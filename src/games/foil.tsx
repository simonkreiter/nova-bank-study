import { useEffect, useRef, type PointerEvent } from 'react'

// Taken from the Low6 reward games, styles inlined for this app.
// The scratch-off layer over a card: a canvas painted silver that the player
// rubs away with a finger or the mouse. It knows nothing about prizes — it
// reports the first touch, and when enough has been rubbed off to count as
// scratched.

// Coverage is tracked on a coarse grid rather than read back from the canvas:
// a cell counts once the brush has passed over its centre. The grid divides
// evenly into the card's three-by-three panels.
const GRID = 24
const PANELS_ACROSS = 3
const CELLS_PER_PANEL = (GRID / PANELS_ACROSS) ** 2
// The card is done once every panel it is waiting on is this far uncovered…
const PANEL_CLEARED_AT = 0.6
// …or once nearly all of it has been rubbed off, whichever comes first.
const CARD_CLEARED_AT = 0.9

type FoilProps = {
	// Fires on every press; the game decides whether it is the first.
	onTouch: () => void
	onCleared: () => void
	// The panels (0–8, row by row) that have to be uncovered before the card
	// counts as scratched: the three that match. Empty until they are known.
	targets: number[]
	// Lifts whatever foil is left.
	lifted: boolean
	// A skin's foil artwork, drawn instead of the silver sheen once it loads.
	texture?: string
	// Fires on every stroke, for a skin's haptics.
	onStroke?: () => void
	// round: a smooth round tip. bristle: a wide dry brush with torn edges,
	// like a dry brush on scratched foil.
	brush?: 'round' | 'bristle'
}

// The bristle brush: a solid round tip ringed with bristle ends of uneven
// reach. Stamped close together along the stroke, the ends draw streaks
// beside it, so its edges tear like a dry brush.
const BRISTLE_ENDS = 120

// The tip, drawn once per press so each stroke tears a little differently.
function makeTip(radius: number) {
	const size = Math.ceil(radius * 2.4)
	const tip = document.createElement('canvas')
	tip.width = tip.height = size
	const context = tip.getContext('2d')!
	const centre = size / 2
	context.fillStyle = '#000'
	context.beginPath()
	context.arc(centre, centre, radius * 0.78, 0, Math.PI * 2)
	context.fill()
	for (let end = 0; end < BRISTLE_ENDS; end++) {
		const angle = Math.random() * Math.PI * 2
		const reach = radius * (0.7 + Math.random() * 0.5)
		context.globalAlpha = 0.55 + Math.random() * 0.45
		context.beginPath()
		context.arc(
			centre + Math.cos(angle) * reach,
			centre + Math.sin(angle) * reach,
			radius * (0.015 + Math.random() * 0.05),
			0,
			Math.PI * 2
		)
		context.fill()
	}
	return tip
}

// How far each of the nine panels has been uncovered.
function panelCoverage(covered: Set<number>): number[] {
	const counts = Array<number>(PANELS_ACROSS * PANELS_ACROSS).fill(0)
	for (const cell of covered) {
		const row = Math.floor(cell / GRID)
		const column = cell % GRID
		const panel =
			Math.floor(row / (GRID / PANELS_ACROSS)) * PANELS_ACROSS +
			Math.floor(column / (GRID / PANELS_ACROSS))
		counts[panel] += 1
	}
	return counts.map((count) => count / CELLS_PER_PANEL)
}

function paint(canvas: HTMLCanvasElement, texture?: HTMLImageElement) {
	const scale = window.devicePixelRatio || 1
	const { width, height } = canvas.getBoundingClientRect()
	canvas.width = Math.round(width * scale)
	canvas.height = Math.round(height * scale)

	const context = canvas.getContext('2d')!
	if (texture) {
		// Cover the card with the artwork, cropped to fill like CSS object-fit: cover.
		const ratio = Math.max(canvas.width / texture.width, canvas.height / texture.height)
		const width = texture.width * ratio
		const height = texture.height * ratio
		context.drawImage(
			texture,
			(canvas.width - width) / 2,
			(canvas.height - height) / 2,
			width,
			height
		)
		return
	}
	const sheen = context.createLinearGradient(0, 0, canvas.width, canvas.height)
	sheen.addColorStop(0, '#d9dce6')
	sheen.addColorStop(0.45, '#9299ab')
	sheen.addColorStop(0.55, '#c3c7d3')
	sheen.addColorStop(1, '#8a90a2')
	context.fillStyle = sheen
	context.fillRect(0, 0, canvas.width, canvas.height)

	// Fine diagonal hatching, so the foil reads as a coating rather than a slab.
	context.strokeStyle = 'rgba(255, 255, 255, 0.16)'
	context.lineWidth = scale
	for (let offset = -canvas.height; offset < canvas.width; offset += 9 * scale) {
		context.beginPath()
		context.moveTo(offset, 0)
		context.lineTo(offset + canvas.height, canvas.height)
		context.stroke()
	}
}

export function Foil({
	onTouch,
	onCleared,
	targets,
	lifted,
	texture,
	onStroke,
	brush = 'round'
}: FoilProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const last = useRef<{ x: number; y: number } | null>(null)
	const covered = useRef(new Set<number>())
	const reported = useRef(false)
	const tip = useRef<HTMLCanvasElement | null>(null)

	// Painted once it has a size, and again if that size changes. A resize
	// starts the foil afresh: there is no telling where the old scratches fall
	// on the new one.
	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return
		let image: HTMLImageElement | undefined
		const observer = new ResizeObserver(() => {
			covered.current.clear()
			reported.current = false
			paint(canvas, image)
		})
		observer.observe(canvas)
		if (texture) {
			const loading = new Image()
			loading.onload = () => {
				image = loading
				// Only before the first scratch: repainting later would put foil back.
				if (covered.current.size === 0) paint(canvas, image)
			}
			loading.src = texture
		}
		return () => observer.disconnect()
	}, [texture])

	// Rubs the foil off along the stroke from the last point to this one.
	function scratch(event: PointerEvent<HTMLCanvasElement>) {
		const canvas = canvasRef.current
		if (!canvas) return
		const box = canvas.getBoundingClientRect()
		const scale = canvas.width / box.width
		const point = { x: event.clientX - box.left, y: event.clientY - box.top }
		const from = last.current ?? point
		const radius =
			brush === 'bristle' ? Math.max(24, box.width * 0.13) : Math.max(18, box.width * 0.075)

		const context = canvas.getContext('2d')!
		context.globalCompositeOperation = 'destination-out'
		if (brush === 'bristle') {
			// Stamps a pixel or two apart; the first stamp of a press is the dab.
			tip.current ??= makeTip(radius * scale)
			const stamp = tip.current
			const length = Math.hypot(point.x - from.x, point.y - from.y)
			const stamps = Math.max(1, Math.ceil(length / 1.5))
			for (let index = 0; index <= stamps; index++) {
				const x = (from.x + ((point.x - from.x) * index) / stamps) * scale
				const y = (from.y + ((point.y - from.y) * index) / stamps) * scale
				context.drawImage(stamp, x - stamp.width / 2, y - stamp.height / 2)
			}
		} else {
			context.lineCap = 'round'
			context.lineJoin = 'round'
			context.lineWidth = radius * 2 * scale
			context.beginPath()
			context.moveTo(from.x * scale, from.y * scale)
			context.lineTo(point.x * scale, point.y * scale)
			context.stroke()
			// A press with no movement still takes a dot off.
			context.beginPath()
			context.arc(point.x * scale, point.y * scale, radius * scale, 0, Math.PI * 2)
			context.fill()
		}
		last.current = point
		onStroke?.()

		const steps = Math.max(1, Math.ceil(Math.hypot(point.x - from.x, point.y - from.y) / radius))
		for (let step = 0; step <= steps; step++) {
			const x = from.x + ((point.x - from.x) * step) / steps
			const y = from.y + ((point.y - from.y) * step) / steps
			const minColumn = Math.max(0, Math.floor(((x - radius) / box.width) * GRID))
			const maxColumn = Math.min(GRID - 1, Math.floor(((x + radius) / box.width) * GRID))
			const minRow = Math.max(0, Math.floor(((y - radius) / box.height) * GRID))
			const maxRow = Math.min(GRID - 1, Math.floor(((y + radius) / box.height) * GRID))
			for (let row = minRow; row <= maxRow; row++) {
				for (let column = minColumn; column <= maxColumn; column++) {
					const centreX = ((column + 0.5) / GRID) * box.width
					const centreY = ((row + 0.5) / GRID) * box.height
					if (Math.hypot(centreX - x, centreY - y) <= radius) {
						covered.current.add(row * GRID + column)
					}
				}
			}
		}

		check()
	}

	// Scratched enough? Asked after every stroke, and again when the targets
	// arrive — the outcome can land after the player has already uncovered
	// the panels it names.
	function check() {
		if (reported.current) return
		const whole = covered.current.size >= GRID * GRID * CARD_CLEARED_AT
		const panels = panelCoverage(covered.current)
		const matched =
			targets.length > 0 && targets.every((panel) => panels[panel] >= PANEL_CLEARED_AT)
		if (whole || matched) {
			reported.current = true
			onCleared()
		}
	}
	useEffect(check)

	return (
		<canvas
			ref={canvasRef}
			aria-hidden="true"
			style={{
				position: 'absolute',
				inset: 0,
				width: '100%',
				height: '100%',
				touchAction: 'none',
				cursor: 'grab',
				borderRadius: 'inherit',
				transition: 'opacity 500ms',
				opacity: lifted ? 0 : 1,
				pointerEvents: lifted ? 'none' : 'auto'
			}}
			onPointerDown={(event) => {
				event.currentTarget.setPointerCapture(event.pointerId)
				last.current = null
				// Every stroke tears a little differently.
				tip.current = null
				onTouch()
				scratch(event)
			}}
			onPointerMove={(event) => {
				if (event.currentTarget.hasPointerCapture(event.pointerId)) scratch(event)
			}}
			onPointerUp={() => {
				last.current = null
			}}
			onPointerCancel={() => {
				last.current = null
			}}
		/>
	)
}
