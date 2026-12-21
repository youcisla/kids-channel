#!/usr/bin/env python3
"""Author the 'How Do Airplanes Fly?' pilot specs (long-form + two distinct Shorts).

Outputs:
  episodes/airplanes/specs/long.json
  episodes/airplanes/specs/short-lift.json
  episodes/airplanes/specs/short-thrust.json
  episodes/airplanes/docs/storyboard_long.md
  episodes/airplanes/docs/storyboard_short_lift.md
  episodes/airplanes/docs/storyboard_short_thrust.md
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
SPECS = os.path.join(EP, "specs")
DOCS = os.path.join(EP, "docs")
os.makedirs(SPECS, exist_ok=True)
os.makedirs(DOCS, exist_ok=True)

AT = lambda l, p: {"16:9": l, "9:16": p}


def say(id, speaker, text, caption=None, emote=None, gesture=None, gapAfter=None, answer=None, answerY=None, pose=None):
    b = {"kind": "say", "id": id, "speaker": speaker, "text": text}
    if caption: b["caption"] = caption
    if emote: b["emote"] = emote
    if gesture: b["gesture"] = gesture
    if gapAfter is not None: b["gapAfter"] = gapAfter
    if answer: b["answer"] = answer
    if answerY is not None: b["answerY"] = answerY
    if pose: b["pose"] = pose
    return b


def pause(id, dur, prompt, hint="Pause and think!", y=None):
    b = {"kind": "pause", "id": id, "dur": dur, "prompt": prompt, "hint": hint}
    if y: b["y"] = y
    return b


def cast(char, slot=None, at=None, expr="happy", pose=None, flip=None, flying=False):
    c = {"char": char, "expr": expr}
    if slot: c["slot"] = slot
    if at: c["at"] = at
    if pose: c["pose"] = pose
    if flip is not None: c["flip"] = flip
    if flying: c["flying"] = flying
    return c


ASSETS = {
    "provenance": [
        {"id": "engine", "type": "code", "source": "doorlessai/explainer-video (MIT)", "license": "MIT", "commercialUse": True},
        {"id": "font-fredoka", "type": "font", "source": "Google Fonts — Fredoka", "license": "SIL OFL 1.1", "commercialUse": True},
        {"id": "tts-kokoro", "type": "voice-model", "source": "hexgrad/Kokoro-82M via kokoro-onnx", "license": "Apache-2.0", "commercialUse": True},
        {"id": "music", "type": "original-audio", "source": "procedural synthesis (pipeline/studio_music.py, pipeline/kids_music.py)", "license": "original work — Tiny Encounters", "commercialUse": True},
        {"id": "artwork", "type": "original-art", "source": "Canvas 2D vector rigs & environments (studio/lib)", "license": "original work — Tiny Encounters", "commercialUse": True},
        {"id": "foley", "type": "original-audio", "source": "procedural Foley from explainer-video core/audio/synth_audio.py", "license": "MIT", "commercialUse": True},
        {"id": "research", "type": "reference", "source": "NASA Glenn Beginner's Guide to Aeronautics & other public sources (see research/claims.json)", "license": "facts cited, no text copied", "commercialUse": True},
    ]
}


def base(production_id, fmt, title, aspect):
    return {
        "schemaVersion": "2.0",
        "productionId": production_id,
        "episodeId": "airplanes",
        "format": fmt,
        "series": "The Tiny Encounters",
        "brand": "Tiny Encounters",
        "episodeNumber": 1,
        "title": title,
        "language": "en",
        "localization": {"default": "en", "supported": ["en"], "ready": ["en"], "note": "All dialogue lives in spec beat.text / caption; duplicate the spec per locale and provide matching voice profiles."},
        "audience": {"minAge": 4, "maxAge": 8, "madeForKids": True},
        "topic": {"id": "how-do-airplanes-fly", "pillar": "machines-engineering", "bigQuestion": "How do airplanes fly?"},
        "cast": ["milo", "tilly", "zuzu", "gale"],
        "render": {"aspect": aspect, "aspects": [aspect], "width": 1080 if aspect == "9:16" else 1920, "height": 1920 if aspect == "9:16" else 1080, "fps": 30, "captions": "burned_in+srt"},
        "audio": {
            "profile": "music_voice_sfx",
            "defaultMood": "adventure",
            "voices": {
                "milo": {"engine": "kokoro", "voice": "am_puck", "speed": 1.07, "pitch": 1.0},
                "tilly": {"engine": "kokoro", "voice": "af_bella", "speed": 0.96, "pitch": 1.0},
                "zuzu": {"engine": "kokoro", "voice": "af_sky", "speed": 1.1, "pitch": 1.06},
                "gale": {"engine": "kokoro", "voice": "bm_george", "speed": 0.9, "pitch": 0.94},
            },
        },
        "assets": ASSETS,
        "qa": {"status": "pending"},
    }


# ===========================================================================
# LONG-FORM: "The Case of the Wobbly Wing" (How Do Airplanes Fly?)
# ===========================================================================
long = base("airplanes-long", "long", "How Do Airplanes Fly? ✈️ The Case of the Wobbly Wing | Tiny Encounters", "16:9")
long["render"]["aspects"] = ["16:9"]
long["topic"].update({
    "learningObjectives": [
        "Name the four forces of flight: lift, weight, thrust and drag.",
        "Explain lift as air being pushed down by a wing while the wing is pushed up (Newton) together with faster air and lower pressure above the curved wing (Bernoulli).",
        "Explain thrust as a propeller or jet pushing air/gas backward so the airplane is pushed forward, and drag as air resistance.",
        "Describe balanced flight: lift equals weight and thrust equals drag.",
        "Describe how wing speed, shape and a gentle tilt change lift, and what a stall is (air swirls, lift drops).",
    ],
    "vocabulary": [
        {"term": "lift", "definition": "The upward push that a wing gets from moving through the air."},
        {"term": "weight", "definition": "The pull of gravity downward."},
        {"term": "thrust", "definition": "The forward push from a propeller or jet engine."},
        {"term": "drag", "definition": "The backward push of air against a moving airplane."},
        {"term": "wing", "definition": "The shaped surface that makes lift by pushing air down."},
        {"term": "stall", "definition": "When a wing tilts too much, air swirls and lift drops."},
    ],
})
long["research"] = {"briefFile": "../research/airplanes_research.md", "claimsFile": "../research/claims.json", "sourceFiles": ["../research/airplanes_research.md"]}

long["scenes"] = [
    {
        "id": "s01_title", "type": "title_card", "environment": "meadow", "music": {"mood": "playful"},
        "leadIn": 0.55, "tailGap": 0.5,
        "stage": [
            cast("milo", slot="left", expr="excited", pose={"armR": 150, "waveR": 1}),
            cast("tilly", slot="right", expr="happy", pose={"armR": 150, "waveR": 1}),
            cast("zuzu", at=AT([1560, 760, 1.05], [520, 1360, 0.95]), expr="happy", pose={"armR": 110, "waveR": 0.6}),
        ],
        "pills": [{"text": "The Tiny Encounters present", "at": 0.1, "y": {"16:9": 108, "9:16": 244}, "size": {"16:9": 34, "9:16": 36}}],
        "heading": [
            {"text": "The Case of the Wobbly Wing", "at": 0.25, "y": {"16:9": 200, "9:16": 320}, "size": {"16:9": 94, "9:16": 104}, "color": "#FFFFFF", "stroke": "#1B2A4A"},
            {"text": "How Do Airplanes Fly?", "at": 0.55, "y": {"16:9": 328, "9:16": 462}, "size": {"16:9": 108, "9:16": 112}, "color": "#FFE14D", "stroke": "#1B2A4A"},
        ],
        "beats": [say("l_open", "zuzu", "Welcome to Tiny Encounters!", emote="excited", gesture="wave")],
    },
    {
        "id": "s02_paperplane", "type": "story", "environment": "meadow", "music": {"mood": "curious"},
        "camera": [{"at": 0, "zoom": 1.06, "x": 0, "y": 0}, {"at": "scene.end", "zoom": 1.0, "x": 0, "y": 0}],
        "stage": [
            cast("milo", at=AT([662, 864, 1.18], [270, 1469, 1.14]), expr="worried", pose={"armR": 80}),
            cast("tilly", at=AT([1258, 864, 1.18], [810, 1469, 1.14]), expr="curious", pose={"armR": 22}),
            cast("zuzu", at=AT([1510, 790, 1.0], [540, 1340, 0.95]), expr="curious", pose={"armR": 100}),
        ],
        "props": [{"kind": "paperplane", "at": AT([960, 430, 1.55], [540, 860, 1.5]), "angle": -0.42, "wobble": 0.34, "bob": 16, "bobSpeed": 2.4}],
        "beats": [
            say("l_p1", "milo", "Oh no! My paper airplane keeps wobbling and diving!", emote="worried", gesture="explain"),
            say("l_p2", "tilly", "Hmm. Big question, Milo. Why do some airplanes fly so smoothly?", emote="curious", gesture="think"),
            say("l_p3", "zuzu", "And how does a giant metal airplane stay up in the sky?", emote="excited", gesture="point"),
            say("l_p4", "milo", "Captain Gale is flying us to the Sky Show today. She will know!", emote="curious", gesture="pointUp"),
            say("l_p5", "tilly", "Then let's ask her. Today's big question is: how do airplanes fly?", emote="happy", gesture="explain"),
        ],
    },
    {
        "id": "s03_hangar", "type": "story", "environment": "hangar", "music": {"mood": "curious"},
        "camera": [{"at": 0, "zoom": 1.04, "x": 0, "y": 0}, {"at": "scene.end", "zoom": 1.0, "x": 10, "y": 0}],
        "stage": [
            cast("milo", at=AT([420, 907, 1.08], [230, 1517, 1.05]), expr="curious"),
            cast("tilly", at=AT([930, 907, 1.1], [520, 1517, 1.0]), expr="happy"),
            cast("gale", at=AT([1470, 907, 1.02], [820, 1517, 0.9]), expr="happy", pose={"armR": 24}),
            cast("zuzu", at=AT([1700, 760, 0.95], [560, 1260, 0.85]), expr="happy", pose={"armR": 100}),
        ],
        "props": [{"kind": "skyhopper", "at": AT([1080, 390, 0.9], [540, 690, 0.74]), "propSpin": 0.02, "wheels": True}],
        "beats": [
            say("l_g1", "gale", "Ahoy, little explorers! Ready for the Big Sky Show?", emote="happy", gesture="wave"),
            say("l_g2", "milo", "Captain Gale, how does our airplane stay up? It is so heavy!", emote="curious", gesture="point"),
            say("l_g3", "gale", "Aha! A wonderful question. Every airplane uses four special helpers. Let's find them in the sky!", emote="happy", gesture="explain"),
            say("l_g4", "zuzu", "Zoom lens ready! Let's go!", emote="excited", gesture="armsUp"),
        ],
    },
    {
        "id": "s04_four_forces", "type": "four_forces", "environment": "cloudcanyon", "music": {"mood": "adventure"},
        "showSpeaker": True,
        "camera": [{"at": 0, "zoom": 1.0, "x": 0, "y": 0}, {"at": "scene.end", "zoom": 1.03, "x": 0, "y": -8}],
        "cues": [
            {"kind": "lift", "at": "line:l_f1", "hideDuringPause": True},
            {"kind": "weight", "at": "line:l_w1", "hideDuringPause": True},
            {"kind": "thrust", "at": "line:l_t1", "hideDuringPause": True},
            {"kind": "drag", "at": "line:l_d1", "hideDuringPause": True},
            {"kind": "balance", "at": "line:l_b1", "hideDuringPause": True},
            {"kind": "steady", "at": "line:l_b2"},
        ],
        "beats": [
            say("l_f1", "tilly", "Look! The Skyhopper is flying high. First helper: LIFT. The wings push the airplane up.", emote="explaining", gesture="pointUp"),
            say("l_w1", "milo", "And what pulls it down? Something is pulling, I can feel it!", emote="curious", gesture="point"),
            say("l_w2", "tilly", "That is WEIGHT. Gravity pulls the airplane down toward the ground.", emote="happy", gesture="explain"),
            say("l_t1", "zuzu", "And this red arrow? Something is pushing the Skyhopper forward!", emote="excited", gesture="point"),
            say("l_t2", "tilly", "That is THRUST. The engine pushes the airplane forward, through the air!", emote="explaining", gesture="explain"),
            say("l_d1", "milo", "Then why doesn't it zoom faster and faster?", emote="thinking", gesture="think"),
            say("l_d2", "tilly", "Air pushes back! That is DRAG. It pushes backward, like invisible wind.", emote="happy", gesture="explain"),
            say("l_b1", "tilly", "When LIFT equals WEIGHT, the airplane stays at the same height. When THRUST equals DRAG, it keeps the same speed.", emote="explaining", gesture="explain"),
            say("l_pf", "zuzu", "Quick question! Which force pushes an airplane up?", emote="curious", gesture="think"),
            pause("p_four", 2.6, "Which force pushes an airplane UP?", "Pause and think!", y={"16:9": 660, "9:16": 380}),
            say("l_b2", "milo", "Yes! Lift equals weight, and thrust equals drag. That's steady flight!", emote="excited", gesture="armsUp", answer="LIFT!", answerY={"16:9": 660, "9:16": 380}),
        ],
    },
    {
        "id": "s05a_wing_lab", "type": "wing_cutaway", "environment": "winglab", "music": {"mood": "curious"},
        "showSpeaker": True, "aoa": 0.14, "stallAoa": 0.34,
        "wingAt": AT([960, 520, 1.12], [520, 900, 0.8]),
        "cues": [
            {"kind": "airflow", "at": "line:l_wl1", "dur": 1.6},
            {"kind": "pressureTop", "at": "line:l_wl3"},
            {"kind": "pressureBelow", "at": "line:l_wl4"},
            {"kind": "deflect", "at": "line:l_wl5", "hideDuringPause": True},
            {"kind": "lift", "at": "line:l_wl6"},
        ],
        "beats": [
            say("l_wl1", "zuzu", "Zoom lens on! We are looking inside a wing, right through the air!", emote="excited", gesture="point"),
            say("l_wl2", "tilly", "A wing is shaped like a hill on top and flatter underneath. Watch the air split around it.", emote="explaining", gesture="point"),
            say("l_wl3", "tilly", "The air flowing over the curved top moves faster. Faster air means lower pressure above the wing.", emote="explaining", gesture="explain"),
            say("l_wl4", "tilly", "Under the wing, the air moves more slowly. Slower air means higher pressure below.", emote="explaining", gesture="point"),
            say("l_wl5", "tilly", "So the higher pressure underneath pushes up. And the wing also tilts the air down behind it!", emote="excited", gesture="pointUp"),
            say("l_pw", "zuzu", "Quick question! Which way does the wing push the air?", emote="curious", gesture="think"),
            pause("p_wing1", 2.4, "Which way does the wing push the air?", "Pause and think!", y={"16:9": 660, "9:16": 380}),
            say("l_wl6", "milo", "Down! The wing pushes air down, and the air pushes the wing up! That's lift!", emote="excited", gesture="armsUp", answer="DOWN!", answerY={"16:9": 282, "9:16": 470}),
            say("l_wl7", "tilly", "Exactly! Both ideas work together: push air down, and faster air on top gives lower pressure. That is lift.", emote="happy", gesture="explain"),
        ],
    },
    {
        "id": "s05b_wing_more", "type": "wing_cutaway", "environment": "winglab", "music": {"mood": "curious"},
        "showSpeaker": True, "aoa": 0.14, "stallAoa": 0.34,
        "wingAt": AT([960, 520, 1.12], [520, 900, 0.8]),
        "cues": [
            {"kind": "airflow", "at": "scene:start", "dur": 0.6},
            {"kind": "pressureTop", "at": "scene:start", "dur": 0.6},
            {"kind": "pressureBelow", "at": "scene:start", "dur": 0.6},
            {"kind": "deflect", "at": "scene:start", "dur": 0.6},
            {"kind": "lift", "at": "scene:start", "dur": 0.6},
            {"kind": "stall", "at": "line:l_wl10", "dur": 1.5},
            {"kind": "recover", "at": "line:l_wl11b", "dur": 1.0},
        ],
        "beats": [
            say("l_wl8", "milo", "What about big wings and fast airplanes? Do they lift more?", emote="curious", gesture="think"),
            say("l_wl9", "tilly", "Yes! Bigger wings, going faster, and a gentle tilt all make more lift.", emote="explaining", gesture="pointUp"),
            say("l_wl10", "zuzu", "Uh-oh! What if the wing tilts too much?", emote="worried", gesture="point"),
            say("l_wl11", "tilly", "Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift.", emote="worried", gesture="explain"),
            say("l_wl11b", "tilly", "Pilots tilt the wing only a little. If it tilts too far, they level it out again!", emote="happy", gesture="pointUp"),
            say("l_wl12", "milo", "Just a little tilt. Got it!", emote="happy", gesture="pointUp"),
        ],
    },
    {
        "id": "s06_propeller", "type": "thrust_drag", "environment": "airfield", "music": {"mood": "adventure"},
        "mode": "propeller", "planeFlip": True, "showSpeaker": True,
        "planeAt": AT([780, 570, 1.2], [520, 900, 1.08]),
        "cues": [{"kind": "thrust", "at": "line:l_tp1", "hideDuringPause": True}, {"kind": "drag", "at": "line:l_tp4"}],
        "beats": [
            say("l_tp1", "tilly", "Now let's look at THRUST. The propeller spins and pushes air backward.", emote="explaining", gesture="point"),
            say("l_tp2", "milo", "And the air pushes the airplane forward!", emote="excited", gesture="point"),
            say("l_pt", "zuzu", "Quick question! What does a propeller push backward?", emote="curious", gesture="think"),
            pause("p_thrust1", 2.4, "What does a propeller push backward?", "Pause and think!", y={"16:9": 780, "9:16": 460}),
            say("l_tp3", "zuzu", "Air! The propeller pushes air backward!", emote="excited", gesture="armsUp", answer="AIR!", answerY={"16:9": 520, "9:16": 460}),
            say("l_tp4", "tilly", "Yes! And air pushes back against the airplane too. That's DRAG.", emote="happy", gesture="explain"),
            say("l_tp5", "zuzu", "Smooth shapes slide through the air with less drag!", emote="excited", gesture="explain"),
            say("l_tp6", "tilly", "Big jet engines push hot gas backward too, so the airplane is pushed forward!", emote="explaining", gesture="point"),
            say("l_tp7", "milo", "Thrust forward, drag backward. Got it!", emote="happy", gesture="pointUp"),
        ],
    },
    {
        "id": "s07_jet_lab", "type": "thrust_drag", "environment": "windtunnel", "music": {"mood": "curious"},
        "mode": "jet", "showSpeaker": True,
        "engineAt": AT([840, 470, 1.28], [500, 760, 1.02]),
        "cues": [{"kind": "thrust", "at": "line:l_j1"}, {"kind": "drag", "at": "line:l_j3"}, {"kind": "steady", "at": "line:l_j4"}],
        "beats": [
            say("l_j1", "tilly", "Here is a jet engine up close. It takes in air, squeezes it, and burns fuel to make hot gas.", emote="explaining", gesture="point"),
            say("l_j2", "zuzu", "And whoosh! The hot gas shoots out backward!", emote="excited", gesture="point"),
            say("l_j3", "tilly", "Yes! And the air around the airplane still pushes back with drag.", emote="happy", gesture="explain"),
            say("l_j4", "tilly", "When thrust equals drag, the airplane flies at a steady speed.", emote="explaining", gesture="explain"),
            say("l_j5", "milo", "So thrust, drag, lift and weight all work together!", emote="excited", gesture="armsUp"),
            say("l_j6", "tilly", "Every single flight!", emote="happy", gesture="pointUp"),
        ],
    },
    {
        "id": "s08_try_strip", "type": "try_it", "environment": "meadow", "music": {"mood": "playful"},
        "experiment": "paper_strip",
        "miloAt": AT([430, 864, 1.2], [250, 1469, 1.16]),
        "tillyAt": AT([1480, 864, 1.14], [820, 1469, 1.08]),
        "safetyText": "Safety first: do this with a grown-up — never walk or run with paper at your mouth!",
        "safetyY": AT([960, 150], [540, 300]),
        "cues": [{"kind": "safety", "at": "line:l_safe1", "dur": 0.4}, {"kind": "blow", "at": "line:l_ts2"}, {"kind": "lift", "at": "line:l_ts3", "dur": 1.4}],
        "beats": [
            say("l_safe1", "tilly", "Safety first! Do this with a grown-up — blow away from people, and never walk or run with paper near your mouth!", emote="explaining", gesture="stop"),
            say("l_ts1", "tilly", "Milo, let's try a test! Hold this strip of paper just under your mouth.", emote="excited", gesture="wave"),
            say("l_ts2", "tilly", "Now blow gently across the top of the paper.", emote="happy", gesture="point"),
            say("l_ts3", "milo", "Whoa! It lifted up! Why did it lift?", emote="amazed", gesture="pointUp"),
            say("l_ts4", "tilly", "Watch! The fast air hugs the curve of the paper. It pushes less on top.", emote="explaining", gesture="explain"),
            say("l_ts4b", "tilly", "So the air underneath pushes the paper up! That's lift, just like a wing!", emote="excited", gesture="pointUp"),
            say("l_ts5", "milo", "I made lift with a piece of paper!", emote="excited", gesture="armsUp"),
        ],
    },
    {
        "id": "s09_try_plane", "type": "try_it", "environment": "meadow", "music": {"mood": "playful"},
        "experiment": "paper_plane",
        "miloAt": AT([360, 864, 1.15], [260, 1469, 1.16]),
        "tillyAt": AT([770, 864, 1.12], [820, 1469, 1.08]),
        "zuzuAt": AT([1150, 562, 1.1], [560, 1469, 1.0]),
        "planeEnd": AT([1420, 330, 1.5], [640, 720, 1.5]),
        "safetyText": "Safety first: throw gently — never at people!",
        "safetyY": AT([960, 110], [540, 250]),
        "cues": [{"kind": "safety", "at": "line:l_safe2", "dur": 0.4}, {"kind": "fix", "at": "line:l_tpl1b", "dur": 0.6}, {"kind": "throw", "at": "line:l_tpl2", "dur": 2.8}, {"kind": "tip", "at": "line:l_tpl3"}],
        "beats": [
            say("l_safe2", "tilly", "Safety first! Throw gently, away from people — and never at faces or eyes!", emote="explaining", gesture="stop"),
            say("l_tpl1", "tilly", "Found it! One wing is bent up, so the air pushes it sideways and it wobbles.", emote="curious", gesture="point"),
            say("l_tpl1b", "tilly", "Let's straighten both wings level, so the air flows smoothly on both sides!", emote="happy", gesture="explain"),
            say("l_tpl2", "milo", "Ready? One, two, three, throw!", emote="excited", gesture="point"),
            say("l_tpl3", "tilly", "Look! Level wings and a straight throw make it glide smoothly!", emote="happy", gesture="point"),
            say("l_tpl4", "zuzu", "Zuzu measured it: super smooth glide!", emote="excited", gesture="wave"),
            say("l_tpl5", "milo", "It works! The wobbly wing is fixed!", emote="excited", gesture="armsUp"),
        ],
    },
    {
        "id": "s10_skyshow", "type": "story", "environment": "airfield", "music": {"mood": "celebrate"},
        "camera": [{"at": 0, "zoom": 1.05, "x": 0, "y": 0}, {"at": "line:l_ss5", "zoom": 1.02, "x": -10, "y": -10}, {"at": "scene.end", "zoom": 1.0, "x": 0, "y": 0}],
        "stage": [
            cast("milo", at=AT([520, 842, 1.1], [230, 1440, 1.06]), expr="excited"),
            cast("tilly", at=AT([920, 842, 1.05], [520, 1440, 1.0]), expr="excited"),
            cast("gale", at=AT([1490, 842, 1.0], [840, 1440, 0.92]), expr="happy"),
            cast("zuzu", at=AT([1250, 560, 1.0], [900, 1150, 0.85]), expr="excited"),
        ],
        "props": [{"kind": "skyhopper", "at": AT([900, 400, 0.95], [540, 700, 0.78]), "flip": True, "propSpin": 1, "wheels": True}],
        "beats": [
            say("l_ss1", "gale", "It's showtime! The Skyhopper is ready for takeoff.", emote="excited", gesture="wave"),
            say("l_ss2", "milo", "Thrust first, right? The propeller pushes air back!", emote="curious", gesture="point"),
            say("l_ss3", "gale", "Exactly. Faster and faster along the runway. Now the wings make lift!", emote="happy", gesture="point"),
            say("l_ss4", "tilly", "Lift is bigger than weight. Up we go!", emote="excited", gesture="pointUp"),
            say("l_ss5", "zuzu", "Wheels up! We're flying!", emote="excited", gesture="armsUp"),
            say("l_ss6", "gale", "And see the tail? The elevator tips the nose up or down. The rudder points the nose left or right.", emote="explaining", gesture="explain"),
            say("l_ss7", "milo", "I can see the whole ocean from up here!", emote="amazed", gesture="wave"),
            say("l_ss8", "tilly", "Lift, weight, thrust, drag. All four helpers, working together!", emote="happy", gesture="explain"),
            say("l_ss9", "milo", "The wobbly wing is fixed! Best sky show ever!", emote="excited", gesture="armsUp"),
        ],
    },
    {
        "id": "s11_recap", "type": "recap_quiz", "environment": "cloudcanyon", "music": {"mood": "quiz"},
        "cardsHeading": "Big Discoveries!", "quizHeading": "Quiz Time!", "quizStartAt": "line:l_q1p",
        "cards": [
            {"title": "LIFT", "body": "Wings push air down. Air pushes the wings up!", "color": "#2EC4B6", "icon": "lift", "revealAt": "line:l_rc1"},
            {"title": "WEIGHT", "body": "Gravity pulls the airplane down.", "color": "#6B4E9B", "icon": "weight", "revealAt": "line:l_rc2"},
            {"title": "THRUST", "body": "The propeller or jet pushes air backward.", "color": "#E8503A", "icon": "thrust", "revealAt": "line:l_rc3"},
            {"title": "DRAG", "body": "Air resists and pushes backward.", "color": "#C9861A", "icon": "drag", "revealAt": "line:l_rc3"},
        ],
        "beats": [
            say("l_rc1", "tilly", "What a flight! Let's remember our four helpers. LIFT pushes the airplane up.", emote="happy", gesture="explain"),
            say("l_rc2", "milo", "WEIGHT pulls it down!", emote="curious", gesture="point"),
            say("l_rc3", "tilly", "THRUST pushes it forward, and DRAG slows it down.", emote="explaining", gesture="point"),
            say("l_q1p", "zuzu", "Quiz time! Which force pushes an airplane up?", emote="curious", gesture="think"),
            pause("p_q1", 2.6, "Which force pushes an airplane UP?", "Pause and think!", y={"16:9": 360, "9:16": 470}),
            say("l_q1", "tilly", "Lift! The wings make lift.", emote="excited", gesture="armsUp", answer="LIFT!", answerY={"16:9": 360, "9:16": 470}),
            say("l_q2p", "zuzu", "Next! A propeller pushes air backward. Which way does the airplane go?", emote="curious", gesture="think"),
            pause("p_q2", 2.6, "A propeller pushes air backward. Which way does the airplane go?", "Pause and think!", y={"16:9": 360, "9:16": 470}),
            say("l_q2", "tilly", "Forward! The air pushes the airplane forward.", emote="happy", gesture="point", answer="FORWARD!", answerY={"16:9": 360, "9:16": 470}),
            say("l_q3p", "zuzu", "Last one! Lift equals weight, and thrust equals drag. What does the airplane do?", emote="curious", gesture="think"),
            pause("p_q3", 2.6, "Lift equals weight, and thrust equals drag. What does the airplane do?", "Pause and think!", y={"16:9": 360, "9:16": 470}),
            say("l_q3", "tilly", "It flies steadily! Great job, explorers!", emote="excited", gesture="pointUp", answer="STEADY FLIGHT!", answerY={"16:9": 360, "9:16": 470}),
        ],
    },
    {
        "id": "s12_outro", "type": "outro", "environment": "meadow", "music": {"mood": "celebrate"},
        "headingText": "Wonder On!", "headingAt": 0.2,
        "questionLines": ["What do rockets push down", "to zoom up into space?"],
        "questionAt": "line:l_o1", "brandAt": "line:l_o2",
        "brandText": "Tiny Encounters", "tagline": "Little adventures, big discoveries.",
        "cta": "Ask a grown-up to follow Tiny Encounters!",
        "stage": [
            cast("milo", at=AT([1080, 864, 0.95], [150, 1469, 0.9]), expr="excited", pose={"armR": 150, "waveR": 1, "armL": 150, "waveL": 1}),
            cast("tilly", at=AT([1330, 864, 0.92], [390, 1469, 0.86]), expr="happy", pose={"armR": 150, "waveR": 1, "armL": 150, "waveL": 1}),
            cast("zuzu", at=AT([1540, 790, 0.95], [610, 1370, 0.88]), expr="excited", pose={"armR": 120, "waveR": 0.6, "armL": 120, "waveL": 0.6}),
            cast("gale", at=AT([1740, 864, 0.95], [870, 1469, 0.9]), expr="happy", pose={"armR": 140, "waveR": 1}),
        ],
        "beats": [
            say("l_o1", "milo", "Wonder on, explorers! What do rockets push down to zoom up into space?", emote="excited", gesture="wave"),
            say("l_o2", "tilly", "Ask a grown-up to follow Tiny Encounters, for more big discoveries!", emote="happy", gesture="wave"),
            say("l_o3", "zuzu", "See you next time, explorers!", emote="excited", gesture="wave"),
        ],
    },
]

long["sfxCues"] = [
    {"at": "line:l_g4", "sfx": "whoosh", "gain": 0.5, "offset": 0.35},
    {"at": "line:l_wl1", "sfx": "pop", "gain": 0.45},
    {"at": "line:l_wl10", "sfx": "riser", "gain": 0.45},
    {"at": "pause:p_wing1.end", "sfx": "chime", "gain": 0.4},
    {"at": "pause:p_four.end", "sfx": "pop", "gain": 0.4},
    {"at": "pause:p_thrust1.end", "sfx": "pop", "gain": 0.4},
    {"at": "line:l_tp1", "sfx": "pop", "gain": 0.4},
    {"at": "line:l_ts3", "sfx": "chime", "gain": 0.5},
    {"at": "line:l_tpl2", "sfx": "whoosh", "gain": 0.55},
    {"at": "line:l_tpl3", "sfx": "chime", "gain": 0.45},
    {"at": "line:l_ss3", "sfx": "riser", "gain": 0.45},
    {"at": "line:l_ss5", "sfx": "whoosh", "gain": 0.55},
    {"at": "pause:p_q1.end", "sfx": "pop", "gain": 0.4},
    {"at": "pause:p_q2.end", "sfx": "pop", "gain": 0.4},
    {"at": "pause:p_q3.end", "sfx": "chime", "gain": 0.45},
    {"at": "line:l_o1", "sfx": "chime", "gain": 0.45},
]
long["publication"] = {
    "approvalRequired": True,
    "targets": {"youtube": [{"accountId": "f6fc4ff0-4936-48a6-987a-6bac32af2682", "handle": "Tiny Encounters"}]},
    "youtube": {
        "title": "How Do Airplanes Fly? ✈️ The Case of the Wobbly Wing | Tiny Encounters",
        "description": "Why don't airplanes fall out of the sky? Join Milo, Tilly, Zuzu and Captain Gale on a bright adventure to discover the four forces of flight: lift, weight, thrust and drag.\n\nMade for curious explorers aged 4 to 8.\nTiny Encounters — Little adventures, big discoveries.",
        "tags": ["how do airplanes fly", "how airplanes fly for kids", "four forces of flight", "lift", "thrust", "drag", "flight for kids", "science for kids", "educational cartoon", "kids learning video", "airplane for kids", "Tiny Encounters"],
        "categoryId": "27", "privacyStatus": "public", "madeForKids": True, "containsSyntheticMedia": False,
    },
}

# ===========================================================================
# SHORT A (LIFT): "Why Don't Airplanes Fall?"
# ===========================================================================
short_lift = base("airplanes-short-lift", "short", "Why Don't Airplanes Fall? ✈️ The Secret of Lift | Tiny Encounters", "9:16")
short_lift["render"]["aspects"] = ["9:16"]
# slower delivery for the youngest viewers (ages 4-8): measured ~218 wpm at 1.07/1.10 was too fast
short_lift["audio"]["voices"]["milo"]["speed"] = 0.78
short_lift["audio"]["voices"]["zuzu"]["speed"] = 0.95
short_lift["topic"].update({
    "bigQuestion": "What keeps an airplane up in the sky?",
    "learningObjectives": ["Explain lift: faster air over a curved wing makes lower pressure, and the wing pushes air down so air pushes the wing up."],
    "vocabulary": [v for v in long["topic"]["vocabulary"] if v["term"] in ("lift", "wing")],
})
short_lift["research"] = long["research"]
short_lift["scenes"] = [
    {
        "id": "a01_hook", "type": "story", "environment": "cloudcanyon", "music": {"mood": "playful"},
        "leadIn": 0.45, "tailGap": 0.35,
        "stage": [
            cast("milo", at=AT([300, 886, 1.1], [250, 1470, 1.14]), expr="curious", pose={"armR": 130}),
            cast("zuzu", at=AT([1500, 780, 1.0], [800, 930, 1.05]), expr="amazed", pose={"armR": 100}),
        ],
        "props": [{"kind": "skyhopper", "at": AT([1300, 360, 0.85], [540, 640, 0.72]), "propSpin": 1, "wheels": False, "float": True, "bob": 10}],
        "beats": [
            say("a_l1", "zuzu", "Milo! Why doesn't that giant airplane fall out of the sky?", emote="amazed", gesture="point"),
            say("a_l2", "milo", "Great question! Let's zoom in on the wing and find out!", emote="curious", gesture="think"),
        ],
    },
    {
        "id": "a02_wing", "type": "wing_cutaway", "environment": "winglab", "music": {"mood": "curious"},
        "leadIn": 0.45, "tailGap": 0.35, "aoa": 0.14, "stallAoa": 0.34,
        "wingAt": AT([960, 520, 1.12], [520, 900, 0.8]),
        "cues": [
            {"kind": "airflow", "at": "line:a_l3", "dur": 1.3},
            {"kind": "pressureTop", "at": "line:a_l4"},
            {"kind": "pressureBelow", "at": "line:a_l5"},
            {"kind": "deflect", "at": "line:a_l6", "hideDuringPause": True},
            {"kind": "lift", "at": "line:a_l6", "offset": 0.35, "hideDuringPause": True},
        ],
        "beats": [
            say("a_l3", "milo", "Look! A wing is curved on top and flatter underneath.", emote="excited", gesture="point"),
            say("a_l4", "milo", "Air over the top moves faster.", emote="explaining", gesture="point"),
            say("a_l4b", "milo", "So the pressure up there gets lower.", emote="explaining", gesture="point"),
            say("a_l5", "milo", "Under the wing, slower air pushes with higher pressure.", emote="explaining", gesture="point"),
            say("a_l6", "milo", "The wing pushes air down.", emote="excited", gesture="pointUp"),
            say("a_l6b", "milo", "And the air pushes the wing up. That's LIFT!", emote="excited", gesture="pointUp"),
            say("a_lq", "milo", "Quick question! Which way does a wing push the air?", emote="curious", gesture="think"),
            pause("a_p1", 3.0, "Which way does a wing push the air?", "Pause and think!", y={"9:16": 380}),
            say("a_l7", "milo", "Down! Push air down, and lift goes up!", emote="excited", gesture="armsUp", answer="DOWN!", answerY={"9:16": 380}),
        ],
    },
    {
        "id": "a03_outro", "type": "outro", "environment": "cloudcanyon", "music": {"mood": "celebrate"},
        "leadIn": 0.4, "tailGap": 0.3,
        "headingText": "You did it!", "headingAt": 0.15,
        "questionLines": ["Now you know why", "airplanes stay up!"],
        "questionAt": "line:a_l8", "brandAt": "line:a_l9",
        "brandText": "Tiny Encounters", "tagline": "Little adventures, big discoveries.",
        "cta": "Ask a grown-up to follow us!",
        "stage": [
            cast("milo", at=AT([300, 886, 1.1], [250, 1470, 1.1]), expr="excited", pose={"armR": 150, "waveR": 1, "armL": 150, "waveL": 1}),
            cast("zuzu", at=AT([1500, 780, 1.0], [800, 1400, 1.05]), expr="excited", pose={"armR": 120, "waveR": 0.6}),
        ],
        "beats": [
            say("a_l8", "milo", "Now you know the secret of lift!", emote="excited", gesture="wave"),
            say("a_l9", "zuzu", "Ask a grown-up to follow Tiny Encounters for more big discoveries!", emote="excited", gesture="wave"),
        ],
    },
]
short_lift["sfxCues"] = [
    {"at": "line:a_l1", "sfx": "pop", "gain": 0.45},
    {"at": "line:a_l3", "sfx": "pop", "gain": 0.45},
    {"at": "line:a_l6", "sfx": "chime", "gain": 0.45},
    {"at": "pause:a_p1.end", "sfx": "chime", "gain": 0.4},
    {"at": "line:a_l8", "sfx": "chime", "gain": 0.45},
]
short_lift["publication"] = {
    "approvalRequired": True,
    "targets": {"youtube": [{"accountId": "f6fc4ff0-4936-48a6-987a-6bac32af2682", "handle": "Tiny Encounters"}]},
    "youtube": {
        "title": "Why Don't Airplanes Fall? ✈️ The Secret of Lift | Tiny Encounters #Shorts",
        "description": "Why doesn't a giant airplane fall out of the sky? Zoom inside a wing with Milo and Zuzu and discover LIFT! A 45-second science adventure for curious kids aged 4 to 8.\n\nTiny Encounters — Little adventures, big discoveries.\n#Shorts #ScienceForKids #HowDoAirplanesFly #Lift #KidsLearning",
        "tags": ["why don't airplanes fall", "lift for kids", "how do airplanes fly", "science shorts", "kids science", "Tiny Encounters"],
        "categoryId": "27", "privacyStatus": "public", "madeForKids": True, "containsSyntheticMedia": False,
    },
}

# ===========================================================================
# SHORT B (THRUST & DRAG): "What Pushes an Airplane Forward?"
# ===========================================================================
short_thrust = base("airplanes-short-thrust", "short", "What Pushes an Airplane Forward? ✈️ The Propeller Secret | Tiny Encounters", "9:16")
short_thrust["render"]["aspects"] = ["9:16"]
short_thrust["topic"].update({
    "bigQuestion": "What pushes a heavy airplane forward?",
    "learningObjectives": ["Explain thrust: a propeller or jet pushes air backward, so the airplane is pushed forward. Explain drag as air resistance."],
    "vocabulary": [v for v in long["topic"]["vocabulary"] if v["term"] in ("thrust", "drag")],
})
short_thrust["research"] = long["research"]
short_thrust["scenes"] = [
    {
        "id": "b01_hook", "type": "story", "environment": "airfield", "music": {"mood": "playful"},
        "leadIn": 0.45, "tailGap": 0.35,
        "stage": [
            cast("milo", at=AT([420, 842, 1.1], [250, 1440, 1.12]), expr="curious", pose={"armR": 110}),
            cast("tilly", at=AT([1490, 842, 1.05], [820, 1440, 1.05]), expr="happy"),
        ],
        "props": [{"kind": "skyhopper", "at": AT([960, 420, 1.0], [560, 760, 0.8]), "flip": True, "propSpin": 0.15, "wheels": True}],
        "beats": [
            say("b_l1", "milo", "This airplane is really heavy! What pushes it forward?", emote="curious", gesture="point"),
            say("b_l2", "tilly", "Let's look at the propeller!", emote="excited", gesture="point"),
        ],
    },
    {
        "id": "b02_prop", "type": "thrust_drag", "environment": "airfield", "music": {"mood": "adventure"},
        "leadIn": 0.45, "tailGap": 0.35, "mode": "propeller", "planeFlip": True,
        "planeAt": AT([780, 570, 1.2], [520, 900, 1.08]),
        "cues": [{"kind": "thrust", "at": "line:b_l3", "hideDuringPause": True}, {"kind": "drag", "at": "line:b_l7"}, {"kind": "steady", "at": "line:b_l8"}],
        "beats": [
            say("b_l3", "tilly", "The propeller spins and pushes air backward!", emote="excited", gesture="point"),
            say("b_l4", "milo", "And the air pushes the airplane forward! Whoosh!", emote="excited", gesture="point"),
            say("b_l5", "tilly", "That push is called THRUST. Jet engines do it too, by pushing hot gas backward.", emote="happy", gesture="explain"),
            say("b_lq", "tilly", "Quick question! What does a propeller push backward?", emote="curious", gesture="think"),
            pause("b_p1", 3.0, "What does a propeller push backward?", "Pause and think!", y={"9:16": 460}),
            say("b_l6", "milo", "Air! But something pushes back, right?", emote="excited", gesture="think", answer="AIR!", answerY={"9:16": 460}),
            say("b_l7", "tilly", "Yes! DRAG is air pushing back. Smooth shapes cut through it!", emote="happy", gesture="explain"),
            say("b_l8", "milo", "So when thrust equals drag, the airplane goes at a steady speed?", emote="curious", gesture="think"),
            say("b_l9", "tilly", "Exactly! When thrust equals drag, the speed stays steady — they work together!", emote="excited", gesture="pointUp"),
        ],
    },
    {
        "id": "b03_outro", "type": "outro", "environment": "cloudcanyon", "music": {"mood": "celebrate"},
        "leadIn": 0.4, "tailGap": 0.3,
        "headingText": "You did it!", "headingAt": 0.15,
        "questionLines": ["Thrust pushes the", "airplane forward!"],
        "questionAt": "line:b_l10", "brandAt": "line:b_l11",
        "brandText": "Tiny Encounters", "tagline": "Little adventures, big discoveries.",
        "cta": "Ask a grown-up to follow us!",
        "stage": [
            cast("milo", at=AT([300, 886, 1.1], [250, 1470, 1.1]), expr="excited", pose={"armR": 150, "waveR": 1, "armL": 150, "waveL": 1}),
            cast("tilly", at=AT([1500, 886, 1.05], [810, 1470, 1.05]), expr="happy", pose={"armR": 150, "waveR": 1}),
        ],
        "beats": [
            say("b_l10", "milo", "Thrust pushes the airplane forward!", emote="excited", gesture="wave"),
            say("b_l11", "tilly", "Ask a grown-up to follow Tiny Encounters for more big discoveries!", emote="happy", gesture="wave"),
        ],
    },
]
short_thrust["sfxCues"] = [
    {"at": "line:b_l1", "sfx": "pop", "gain": 0.45},
    {"at": "line:b_l3", "sfx": "whoosh", "gain": 0.5},
    {"at": "pause:b_p1.end", "sfx": "pop", "gain": 0.4},
    {"at": "line:b_l10", "sfx": "chime", "gain": 0.45},
]
short_thrust["publication"] = {
    "approvalRequired": True,
    "targets": {"youtube": [{"accountId": "f6fc4ff0-4936-48a6-987a-6bac32af2682", "handle": "Tiny Encounters"}]},
    "youtube": {
        "title": "What Pushes an Airplane Forward? ✈️ The Propeller Secret | Tiny Encounters #Shorts",
        "description": "A propeller pushes air backward, so the airplane is pushed forward! Discover THRUST and DRAG with Milo and Tilly in 45 seconds. Science for curious kids aged 4 to 8.\n\nTiny Encounters — Little adventures, big discoveries.\n#Shorts #ScienceForKids #Thrust #HowDoAirplanesFly #KidsLearning",
        "tags": ["thrust for kids", "how do airplanes fly", "propeller for kids", "drag for kids", "science shorts", "Tiny Encounters"],
        "categoryId": "27", "privacyStatus": "public", "madeForKids": True, "containsSyntheticMedia": False,
    },
}


def write_spec(name, spec):
    ps = os.path.join(SPECS, f"{name}.json")
    with open(ps, "w", encoding="utf-8") as f:
        json.dump(spec, f, indent=2, ensure_ascii=False)
    print("wrote", ps)


def write_storyboard(name, spec):
    lines = [f"# Storyboard — {spec['title']}", "", f"- Production: `{spec['productionId']}` ({spec['format']}, {spec['render']['aspect']}, {spec['render']['width']}x{spec['render']['height']} @ {spec['render']['fps']} fps)", f"- Audience: ages {spec['audience']['minAge']}–{spec['audience']['maxAge']}, made for kids", ""]
    for sc in spec["scenes"]:
        lines.append(f"## Scene `{sc['id']}` — {sc['type']} · environment: {sc.get('environment')} · mood: {sc.get('music',{}).get('mood')}")
        if sc.get("cues"):
            lines.append("- Cues: " + ", ".join(f"{c.get('kind')}←{c.get('at')}" for c in sc["cues"]))
        lines.append("")
        lines.append("| # | Beat | Speaker | Line / Prompt | Direction |")
        lines.append("|---|------|---------|----------------|-----------|")
        for i, b in enumerate(sc.get("beats", [])):
            if b["kind"] == "say":
                direction = ", ".join(x for x in [b.get("emote"), b.get("gesture"), ("answer=" + b["answer"]) if b.get("answer") else None] if x)
                lines.append(f"| {i+1} | say `{b['id']}` | {b['speaker']} | {b['text']} | {direction} |")
            elif b["kind"] == "pause":
                lines.append(f"| {i+1} | pause `{b['id']}` | — | {b['prompt']} ({b.get('dur', 2.5)}s) | {b.get('hint','Pause and think!')} |")
            else:
                lines.append(f"| {i+1} | {b['kind']} | — | — | {b.get('dur',0.8)}s |")
        lines.append("")
    p = os.path.join(DOCS, f"storyboard_{name.replace('-', '_')}.md")
    with open(p, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("wrote", p)


def write_script(name, spec, label):
    lines = [f"# Script — {label} — {spec['title']}", "",
             f"Production: `{spec['productionId']}` · {spec['format']} · {spec['render']['aspect']} · audience {spec['audience']['minAge']}–{spec['audience']['maxAge']} · made for kids", "",
             f"**Big question:** {spec['topic']['bigQuestion']}", "",
             f"**Learning objectives:** {'; '.join(spec['topic']['learningObjectives'])}", ""]
    for sc in spec["scenes"]:
        lines.append(f"## Scene {sc['id']} ({sc['type']}, {sc.get('environment')}, mood: {sc.get('music', {}).get('mood')})")
        if sc.get("safetyText"):
            lines.append(f"- *On-screen safety pill:* {sc['safetyText']}")
        for b in sc.get("beats", []):
            if b["kind"] == "say":
                extra = ", ".join(x for x in [b.get("emote"), b.get("gesture")] if x)
                ans = f" → answer badge: {b['answer']}" if b.get("answer") else ""
                cap = f" → caption: \"{b['caption']}\"" if b.get("caption") else ""
                lines.append(f"- **{b['speaker'].upper()}**: {b['text']} ({extra}){ans}{cap}")
            elif b["kind"] == "pause":
                lines.append(f"- *(PAUSE {b.get('dur', 2.5)}s — \"{b['prompt']}\" — {b.get('hint', 'Pause and think!')})*")
            else:
                lines.append(f"- *({b['kind']} {b.get('dur', 0.8)}s)*")
        lines.append("")
    p = os.path.join(DOCS, "scripts", f"script_{name.replace('-', '_')}.md")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("wrote", p)


SCRIPT_LABELS = {"long": "Long-form", "short-lift": "Short A (LIFT)", "short-thrust": "Short B (THRUST & DRAG)"}
for _name, _spec in (("long", long), ("short-lift", short_lift), ("short-thrust", short_thrust)):
    write_spec(_name, _spec)
    write_storyboard(_name, _spec)
    write_script(_name, _spec, SCRIPT_LABELS[_name])
