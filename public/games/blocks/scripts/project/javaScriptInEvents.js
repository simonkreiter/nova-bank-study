runOnStartup(async runtime => {
	runtime.addEventListener("beforeprojectstart", () => {
		OnBeforeProjectStart(runtime);
	});
});

async function OnBeforeProjectStart(runtime) {

	globalThis.g_runtime = runtime;

	//Comment these out before packaging for dev and prod
	//Just for preview testing in C3 if BE isn't up.
	//globalThis.debugToken = runtime.globalVars.debugToken;
	//globalThis.debugMatchId = runtime.globalVars.debugMatchId;

	const makeLogger = (fn) => (...args) => { try { fn(...args); } catch {} };

	// Load env.json
	const envUrl = await runtime.assets.getProjectFileUrl("env.json");
	const envRes = await fetch(envUrl, { cache: "no-store" });

	if (!envRes.ok) {
		throw new Error("Missing env.json");
	}

	const env = await envRes.json();

	const currentEnv = String(env.ENV || "DEV").toUpperCase();

	const baseKey =
		currentEnv === "PROD"
		? "PROD_API_BASE_URL"
		: "DEV_API_BASE_URL";

	const apiURL =
		String(env[baseKey] || "")
		.replace(/\/+$/, "");

	const devLog =
		currentEnv === "PROD"
		? makeLogger(() => {})
		: makeLogger(console.log);

	globalThis.APP_CONFIG = {
		env: currentEnv,
		apiURL,
		devLog
	};

	initBackend();
}

/* ---------------- INIT ---------------- */

async function initBackend() {

	const params = new URLSearchParams(window.location.search);

	const accessToken =
		params.get("at") ||
		globalThis.debugToken ||
		null;

	const matchId =
		params.get("matchId") ||
		globalThis.debugMatchId ||
		null;


	globalThis.ACCESS_TOKEN = accessToken;
	globalThis.MATCH_ID = matchId;
	globalThis.GAME_BREAKDOWN = [];

	g_runtime.globalVars.seed_matchID = matchId || "missing_matchId"

	if (accessToken && matchId) {
		auth_success();

	} else {
		auth_failed();
	}


}

/* ---------------- GETTERS ---------------- */

function getAccessToken() {
	return globalThis.ACCESS_TOKEN || null;
}

function getMatchId() {
	return globalThis.MATCH_ID || null;
}

/* ---------------- AUTH EVENTS ---------------- */

function auth_success() {

	sendMessageToApp("AUTH_SUCCESS", {
		matchId: getMatchId(),
		timestamp: Date.now()
	});

	load_game_state()

}

function auth_failed() {
	const msg = {
		token: getAccessToken(),
		matchId: getMatchId(),
		timestamp: Date.now()
	}

	sendMessageToApp("AUTH_FAILED", msg );

	console.error("AUTH_FAILED", msg)
}

/* ---------------- GAME EVENTS ---------------- */

function game_loaded() {

	g_runtime.callFunction("loadingDone")

	const message = {
		eventName: "GAME_LOADED",
		context: {
			matchId: getMatchId(),
			timestamp: Date.now()
		}
	};

	sendMessageToApp(message.eventName, message.context);
}

function game_started() {

	const message = {
		eventName: "GAME_STARTED",
		context: {
			matchId: getMatchId(),
			timestamp: Date.now()
		}
	};

	sendMessageToApp(message.eventName, message.context);
}

function history(name, value, subtotal) {
    globalThis.GAME_BREAKDOWN.push({
        name: name,
        value: value,
		total: subtotal,
        timestamp: Date.now()
    });
	APP_CONFIG.devLog(globalThis.GAME_BREAKDOWN)
}

async function game_ended(score) {

	const token = getAccessToken();
	const matchId = getMatchId();

	const payload = {
        score: Number(score) || 0,
        breakdown: globalThis.GAME_BREAKDOWN
    };

	const message = {
		eventName: "GAME_ENDED",
		context: {
            matchId: matchId,
            score: payload.score,
            breakdown: payload.breakdown,
            timestamp: Date.now()
        }
	};

	sendMessageToApp(message.eventName, message.context);

	try {

		const res = await fetch(
			`${APP_CONFIG.apiURL}/api/game-finish`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token}`
				},
				body: JSON.stringify(payload)
			}
		);

		if (!res.ok) {
			throw new Error(res.status);
		}

		await res.json().catch(() => ({}));

	}
	catch {

		auth_failed();
	}
}

function game_quit() {

	sendMessageToApp("QUIT_VIEW", {
		matchId: getMatchId(),
		timestamp: Date.now()
	});
}

/* ---------------- GAME STATE (SAVE / LOAD) ---------------- */

async function save_game_state(save) {
    const token = getAccessToken();

    try {
        const res = await fetch(`${APP_CONFIG.apiURL}/api/game-state`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(save)
        });

        // Treat any failed save as non-fatal — keep playing, retry on the next checkpoint.
        if (!res.ok) {
            APP_CONFIG.devLog("Save state failed, status:", res.status);
        }
    } catch (err) {
        APP_CONFIG.devLog("Save state network error:", err);
    }

	APP_CONFIG.devLog("Sending save");
}

async function load_game_state() {
    const token = getAccessToken();

    try {
        const res = await fetch(`${APP_CONFIG.apiURL}/api/game-state`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!res.ok) {
            APP_CONFIG.devLog("Load state failed, status:", res.status);
			//failed but the Auth was good, so we continue
			console.warn("Failed Load State, continue with fresh game.")
			g_runtime.callFunction("BE_jsonLoad")
            return null;
        }

        const data = await res.json();
        
        setJson("jsonLoad", data);

		return data; 
        
        // Returns payload shaped like:
        // { "success": true, "data": { "state": {...}|null, "finished": false, "updatedAt": "2026-08-17T..." } }
    } catch (err) {
        APP_CONFIG.devLog("Load state network error:", err);



        return null;
    }
}

/* ---------------- BRIDGE ---------------- */

function sendMessageToApp(eventName, context = {}) {

	const message = { eventName, context };

	try {

		// Browser / iframe
		window.parent?.postMessage(message, "*");

		// iOS standard channel
		window.webkit?.messageHandlers?.message?.postMessage(message);

		// iOS custom channel
		window.webkit?.messageHandlers?.appMessge?.postMessage(message);

		// Android standard channel
		window.Android?.message?.(JSON.stringify(message));

		// Android custom channel
		window.Android?.appMessge?.(JSON.stringify(message));

		APP_CONFIG.devLog("Game Sent:", message);
	}
	catch {}
}

function setJson(name, data) {
	const c3json = g_runtime.objects[name].getFirstInstance();
	c3json.setJsonDataCopy(data);
	//c3json.setJsonString(data); // use this if json comes in the form of a string instead of object
	g_runtime.callFunction("BE_" + [name])

}

const scriptsInEvents = {

	async Ebackend_Event7_Act1(runtime, localVars)
	{
		game_started()
	},

	async Ebackend_Event8_Act1(runtime, localVars)
	{
		game_ended(localVars.endScore)
	},

	async Ebackend_Event9_Act1(runtime, localVars)
	{
		game_quit()
	},

	async Ebackend_Event11_Act2(runtime, localVars)
	{
		history(localVars.name, localVars.value, localVars.subtotal)
	},

	async Ebackend_Event18_Act1(runtime, localVars)
	{
		game_loaded()
	},

	async Ebackend_Event21_Act3(runtime, localVars)
	{
		const saveJson = g_runtime.objects.jsonLoad.getFirstInstance();
		const data = saveJson.getJsonDataCopy();
		save_game_state(data)
	}
};

globalThis.C3.JavaScriptInEvents = scriptsInEvents;
