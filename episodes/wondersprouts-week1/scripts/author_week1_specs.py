#!/usr/bin/env python3
"""Author 18 WonderSprouts Week-1 Shorts (distinct topics, 3 per day for 6 days).

Writes:
  episodes/wondersprouts-week1/specs/<productionId>.json
  episodes/wondersprouts-week1/docs/scripts/<productionId>.md
  studio/config/wondersprouts_week1_copy.json  (per-platform post copy)
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(EP))
SPECS = os.path.join(EP, "specs")
DOCS = os.path.join(EP, "docs", "scripts")
COPY_PATH = os.path.join(ROOT, "studio", "config", "wondersprouts_week1_copy.json")
os.makedirs(SPECS, exist_ok=True)
os.makedirs(DOCS, exist_ok=True)

AT = lambda l, p: {"16:9": l, "9:16": p}
POS = {
    "left": AT([300, 886, 1.1], [250, 1470, 1.14]),
    "right": AT([1500, 780, 1.0], [800, 1470, 1.05]),
    "outL": AT([300, 886, 1.1], [250, 1470, 1.1]),
    "outR": AT([1500, 780, 1.0], [800, 1400, 1.05]),
}
CTA = "Ask a grown-up to follow WonderSprouts for more big discoveries!"
TAGLINE = "Little adventures. Big discoveries."


def say(id, speaker, text, emote="happy", gesture=None, answer=None, answerY=None):
    b = {"kind": "say", "id": id, "speaker": speaker, "text": text, "emote": emote}
    if gesture: b["gesture"] = gesture
    if answer: b["answer"] = answer
    if answerY: b["answerY"] = answerY
    return b


def cast(char, pos, expr="happy", pose=None):
    c = {"char": char, "expr": expr, "at": POS[pos]}
    if pose: c["pose"] = pose
    return c


def base(idx, t):
    return {
        "schemaVersion": "2.0",
        "productionId": t["id"],
        "episodeId": "wondersprouts-week1",
        "format": "short",
        "series": "WonderSprouts",
        "brand": "WonderSprouts",
        "episodeNumber": idx,
        "title": t["title"],
        "language": "en",
        "localization": {"default": "en", "supported": ["en"], "ready": ["en"], "note": "All dialogue lives in spec beat.text; duplicate per locale."},
        "audience": {"minAge": 4, "maxAge": 8, "madeForKids": True},
        "topic": {"id": t["slug"], "pillar": t["pillar"], "bigQuestion": t["bigQuestion"], "learningObjectives": [t["objective"]], "vocabulary": [{"term": t["vocab"][0], "definition": t["vocab"][1]}]},
        "cast": ["milo", "tilly", "zuzu", "gale"],
        "render": {"aspect": "9:16", "aspects": ["9:16"], "width": 1080, "height": 1920, "fps": 24, "captions": "burned_in+srt", "posterTime": 3.2},
        "audio": {
            "profile": "music_voice_sfx", "defaultMood": "adventure",
            "voices": {
                "milo": {"engine": "kokoro", "voice": "am_puck", "speed": 0.78, "pitch": 1.0},
                "tilly": {"engine": "kokoro", "voice": "af_bella", "speed": 0.96, "pitch": 1.0},
                "zuzu": {"engine": "kokoro", "voice": "af_sky", "speed": 0.95, "pitch": 1.06},
                "gale": {"engine": "kokoro", "voice": "bm_george", "speed": 0.9, "pitch": 0.94},
            },
        },
        "assets": {"provenance": [
            {"id": "engine", "type": "code", "source": "doorlessai/explainer-video (MIT)", "license": "MIT", "commercialUse": True},
            {"id": "font-fredoka", "type": "font", "source": "Google Fonts — Fredoka", "license": "SIL OFL 1.1", "commercialUse": True},
            {"id": "tts-kokoro", "type": "voice-model", "source": "hexgrad/Kokoro-82M via kokoro-onnx", "license": "Apache-2.0", "commercialUse": True},
            {"id": "music", "type": "original-audio", "source": "procedural synthesis (pipeline/studio_music.py)", "license": "original work — WonderSprouts", "commercialUse": True},
            {"id": "artwork", "type": "original-art", "source": "Canvas 2D vector rigs, environments and concept illustrations (studio/lib)", "license": "original work — WonderSprouts", "commercialUse": True},
            {"id": "foley", "type": "original-audio", "source": "procedural Foley from explainer-video core/audio/synth_audio.py", "license": "MIT", "commercialUse": True},
            {"id": "research", "type": "reference", "source": "public science-education references (see ../research/claims.md)", "license": "facts cited, no text copied", "commercialUse": True},
        ]},
        "qa": {"status": "pending"},
        "research": {"briefFile": "../research/claims.md", "sourceFiles": ["../research/claims.md"]},
    }


def build_spec(idx, t):
    s = base(idx, t)
    h1, h2 = t["hook"]
    env = t["env"]
    s["scenes"] = [
        {
            "id": "h01_hook", "type": "story", "environment": env, "music": {"mood": "playful"}, "leadIn": 0.45, "tailGap": 0.35,
            "stage": [cast(h1[0], "left", "curious"), cast(h2[0], "right", "curious")],
            "beats": [say("h1", h1[0], h1[1], h1[2], h1[3]), say("h2", h2[0], h2[1], h2[2], h2[3])],
        },
        {
            "id": "h02_concept", "type": "concept", "environment": env, "concept": t["concept"], "showSpeaker": True,
            "music": {"mood": "curious"}, "leadIn": 0.45, "tailGap": 0.35,
            "cues": [{"kind": k, "at": f"line:c{v}", "hideDuringPause": True} for k, v in t["cues"].items()],
            "labels": [
                {"slot": lb[0], "text": lb[1], "at": f"line:c{lb[2]}", **({"until": f"line:c{lb[3]}"} if lb[3] else {}), "bg": lb[4]}
                for lb in t["labels"]
            ],
        },
        {
            "id": "h03_outro", "type": "outro", "environment": "meadow", "music": {"mood": "celebrate"}, "leadIn": 0.4, "tailGap": 0.3,
            "headingText": "You did it!", "headingAt": 0.15,
            "questionLines": t["questionLines"], "questionAt": "line:o1", "brandAt": "line:o2",
            "brandText": "WonderSprouts", "tagline": TAGLINE, "cta": "Ask a grown-up to follow WonderSprouts!",
            "stage": [cast(h1[0], "outL", "excited", {"armR": 150, "waveR": 1, "armL": 150, "waveL": 1}),
                      cast(h2[0], "outR", "excited", {"armR": 150, "waveR": 1})],
            "beats": [say("o1", t["outro"][0][0], t["outro"][0][1], "excited", "wave"),
                      say("o2", t["outro"][1][0], t["outro"][1][1], "excited", "wave")],
        },
    ]
    beats = []
    body = t["body"]
    for i, (sp, tx, em, ge) in enumerate(body[:-1], start=1):
        beats.append(say(f"c{i}", sp, tx, em, ge))
    pre, ans, _ = t["pause"]
    beats.append({"kind": "pause", "id": "cp", "dur": 2.8, "prompt": pre, "hint": "Pause and think!", "y": {"9:16": 380}})
    sp, tx, em, ge = body[-1]
    beats.append(say(f"c{len(body)}", sp, tx, em, ge, answer=ans, answerY={"9:16": 380}))
    s["scenes"][1]["beats"] = beats
    s["sfxCues"] = [
        {"at": "line:h1", "sfx": "pop", "gain": 0.4},
        {"at": "line:c1", "sfx": "pop", "gain": 0.4},
        {"at": "line:c2", "sfx": "whoosh", "gain": 0.35},
        {"at": "pause:cp.end", "sfx": "chime", "gain": 0.4},
        {"at": "line:o1", "sfx": "chime", "gain": 0.4},
    ]
    yt_title = f"{t['ytTitle']} | WonderSprouts #Shorts"
    if len(yt_title) > 100:
        yt_title = f"{t['ytTitle']} #Shorts | WonderSprouts"
    yt_desc = (f"{t['question']}\n\n{t['summary']}\n\nWonderSprouts — {TAGLINE}\n"
               f"#Shorts #ScienceForKids #{t['topicTag']} #KidsLearning #WonderSprouts")
    s["publication"] = {
        "approvalRequired": True,
        "targets": {"youtube": [{"accountId": "5bfaf9bb-2c5e-42b7-8864-7e6221a97212", "handle": "Wonder Sprouts"}]},
        "youtube": {
            "title": yt_title, "description": yt_desc,
            "tags": list(dict.fromkeys(t["tags"] + ["WonderSprouts", "science for kids", "shorts"])),
            "categoryId": "27", "privacyStatus": "public", "madeForKids": True, "containsSyntheticMedia": False,
        },
    }
    return s


def build_copy(spec, t):
    q = t["question"]
    emoji = t["emoji"]
    tag = t["topicTag"]
    return {
        "format": "short",
        "video": f"episodes/wondersprouts-week1/out/{t['id']}/video.mp4",
        "youtube": {
            "title": spec["publication"]["youtube"]["title"],
            "description": spec["publication"]["youtube"]["description"],
            "tags": spec["publication"]["youtube"]["tags"],
            "categoryId": "27", "privacyStatus": "public", "madeForKids": True, "containsSyntheticMedia": False,
        },
        "tiktok": {"caption": f"{q} {emoji} {t['summary']} #WonderSprouts #ScienceForKids #{tag} #STEMforkids #Shorts"},
        "instagram": {"caption": f"{q} {emoji}\n\n{t['summary']}\n\n🌱 {TAGLINE}\n#WonderSprouts #ScienceForKids #{tag} #KidsLearning #STEMforkids #Shorts"},
        "facebook": {"title": f"{q} {emoji} | WonderSprouts", "description": f"{t['summary']}\n\n🌱 {TAGLINE} #WonderSprouts #ScienceForKids #{tag}", "publishAs": "reel"},
    }


TOPICS = [
    dict(id="ws-trains-track", slug="trains-track", concept="trains", env="hangar", pillar="machines-engineering",
         title="Why Don't Trains Fall Off the Track? 🚂 The Flange Secret | WonderSprouts",
         ytTitle="Why Don't Trains Fall Off the Track? 🚂 The Flange Secret",
         question="Why don't trains fall off the track?", emoji="🚂", topicTag="TrainsForKids",
         bigQuestion="Why don't trains fall off the track?",
         objective="Explain how a wheel flange guides the wheel along the rail and keeps the train on the track.",
         vocab=("flange", "The lip on the inside edge of a train wheel that presses against the rail."),
         hook=[("zuzu", "Milo! This train is super fast. Why doesn't it roll off the track?", "curious", "point"),
               ("milo", "Look at the wheels! Let's find the secret!", "excited", "think")],
         body=[("tilly", "Train wheels have a clever lip called a flange.", "explaining", "point"),
               ("tilly", "The flange sticks down along the inside edge of the rail.", "explaining", "point"),
               ("tilly", "When the wheels drift sideways, the flange bumps the rail.", "explaining", "explain"),
               ("tilly", "The rail pushes it gently back toward the middle.", "happy", "explain"),
               ("tilly", "Quick question! What keeps the wheels from sliding off?", "curious", "think"),
               ("tilly", "The flange! It hugs the rail and keeps the train on track.", "excited", "armsUp")],
         pause=("What keeps the wheels from sliding off?", "THE FLANGE!", None),
         cues={"a": 1, "b": 2, "c": 4},
         labels=[("top", "Train wheels have a lip called a flange", 1, None, "#177E78"),
                 ("bottom", "The flange presses against the side of the rail", 3, 5, "#3E8FD6"),
                 ("bottom", "The rail pushes it back — the train stays on track!", 6, None, "#2F8F4E")],
         outro=[("zuzu", "Flanges keep trains safely on the rails!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "trains stay on the track!"],
         summary="Fast wheels, a clever lip called a flange, and a rail that guides them home — discover why trains stay on track!",
         tags=["trains for kids", "flange", "how trains work", "train wheels", "machines for kids"]),

    dict(id="ws-sky-blue", slug="sky-blue", concept="sky_blue", env="cloudcanyon", pillar="science-discoveries",
         title="Why Is the Sky Blue? 🌈 Sunlight and Tiny Air Bits | WonderSprouts",
         ytTitle="Why Is the Sky Blue? 🌈 Sunlight and Tiny Air Bits",
         question="Why is the sky blue?", emoji="🌈", topicTag="WhyIsTheSkyBlue",
         bigQuestion="Why is the sky blue?",
         objective="Explain that sunlight is a mix of colors and air scatters blue light much more than red, making the sky look blue.",
         vocab=("scatter", "To bounce light in many different directions."),
         hook=[("milo", "Zuzu, why is the sky blue? The sea looks blue too!", "curious", "point"),
               ("zuzu", "Zoom lens on! Let's look at sunlight and air!", "excited", "pointUp")],
         body=[("tilly", "Sunlight looks white, but it is a mix of all colors.", "explaining", "point"),
               ("tilly", "Tiny bits of air scatter the blue light in every direction.", "explaining", "explain"),
               ("tilly", "Blue light bounces all around the sky and reaches our eyes.", "explaining", "explain"),
               ("tilly", "Red light scatters less and mostly passes straight through.", "curious", "point"),
               ("tilly", "Quick question! Which color of sunlight scatters the most?", "curious", "think"),
               ("tilly", "Blue! That scattered light makes the whole sky look blue.", "excited", "armsUp")],
         pause=("Which color of sunlight scatters the most?", "BLUE!", None),
         cues={"a": 1, "b": 2, "c": 6},
         labels=[("top", "Sunlight is a mix of all colors", 1, None, "#3E8FD6"),
                 ("bottom", "Tiny air bits scatter blue light everywhere", 2, 6, "#177E78"),
                 ("bottom", "Scattered blue light reaches our eyes — the sky looks blue!", 6, None, "#2F8F4E")],
         outro=[("milo", "Blue light scatters everywhere — that's why!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "the sky looks blue!"],
         summary="Sunlight is a mix of all colors. Tiny bits of air scatter blue light all around the sky, so that is the color we see!",
         tags=["why is the sky blue", "sky blue for kids", "sunlight", "colors for kids", "science for kids"]),

    dict(id="ws-rain-cycle", slug="rain-cycle", concept="rain", env="meadow", pillar="nature-oceans",
         title="Where Does Rain Come From? 🌧️ The Water Cycle | WonderSprouts",
         ytTitle="Where Does Rain Come From? 🌧️ The Water Cycle",
         question="Where does rain come from?", emoji="🌧️", topicTag="WaterCycle",
         bigQuestion="Where does rain come from?",
         objective="Describe evaporation, condensation into cloud droplets, droplet growth, and rain falling.",
         vocab=("vapor", "Water that has turned into an invisible gas in the air."),
         hook=[("zuzu", "Milo! Look at the clouds. Where does all that rain come from?", "curious", "pointUp"),
               ("milo", "Let's follow a water drop and find out!", "excited", "think")],
         body=[("tilly", "The Sun warms the sea and lakes. Water turns into vapor.", "explaining", "pointUp"),
               ("tilly", "Tiny bits of vapor float up into the sky.", "explaining", "point"),
               ("tilly", "High up it is cold, so vapor cools into tiny cloud drops.", "explaining", "explain"),
               ("tilly", "The drops bump together and grow bigger and heavier.", "curious", "explain"),
               ("tilly", "Quick question! What happens when cloud drops get too heavy?", "curious", "think"),
               ("tilly", "They fall as rain! That is where rain comes from.", "excited", "armsUp")],
         pause=("What happens when cloud drops get too heavy?", "THEY FALL!", None),
         cues={"a": 1, "b": 3, "c": 6},
         labels=[("top", "The Sun warms water into vapor", 1, None, "#177E78"),
                 ("bottom", "Vapor floats up and cools into cloud drops", 3, 5, "#3E8FD6"),
                 ("bottom", "Heavy drops fall as rain!", 6, None, "#2F8F4E")],
         outro=[("milo", "Sun, vapor, cloud, rain — the water cycle!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know where", "rain comes from!"],
         summary="The Sun warms water into vapor, vapor cools into cloud drops, and heavy drops fall as rain. Follow the water cycle!",
         tags=["where does rain come from", "water cycle for kids", "rain", "weather for kids", "science for kids"]),

    dict(id="ws-submarine-dive", slug="submarine-dive", concept="submarine", env="coast", pillar="machines-engineering",
         title="How Does a Submarine Dive? 🚢 Ballast Tanks Explained | WonderSprouts",
         ytTitle="How Does a Submarine Dive? 🚢 Ballast Tanks Explained",
         question="How does a submarine dive?", emoji="🚢", topicTag="SubmarinesForKids",
         bigQuestion="How does a submarine dive and come back up?",
         objective="Explain how ballast tanks fill with water to make a submarine sink and use air to rise.",
         vocab=("ballast tank", "A tank that can fill with water or air to make a submarine heavier or lighter."),
         hook=[("milo", "Tilly! How does a submarine go under the water and come back up?", "curious", "point"),
               ("tilly", "Great question! Look at its ballast tanks!", "excited", "pointUp")],
         body=[("tilly", "A submarine has tanks that can hold water or air.", "explaining", "point"),
               ("tilly", "When the tanks fill with water, the submarine gets heavier.", "explaining", "explain"),
               ("tilly", "Heavier for its size than the water around it, it sinks down.", "explaining", "pointUp"),
               ("tilly", "To rise, air pushes the water out of the tanks.", "excited", "explain"),
               ("tilly", "Quick question! What goes into the tanks to make it dive?", "curious", "think"),
               ("tilly", "Water! Filling the tanks makes the submarine dive.", "excited", "armsUp")],
         pause=("What goes into the tanks to make it dive?", "WATER!", None),
         cues={"a": 1, "b": 3, "c": 4},
         labels=[("top", "Ballast tanks hold water or air", 1, None, "#177E78"),
                 ("bottom", "Air in the tanks helps it float", 1, 2, "#3E8FD6"),
                 ("bottom", "Water fills the tanks — it sinks!", 3, 4, "#E8503A"),
                 ("bottom", "Air blows water out — it rises!", 4, None, "#2F8F4E")],
         outro=[("milo", "Fill with water to dive, blow air in to rise!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know how", "submarines dive and rise!"],
         summary="Ballast tanks let a submarine hold water or air. Fill them with water to dive, blow air in to rise!",
         tags=["how does a submarine dive", "submarine for kids", "ballast tank", "buoyancy for kids", "machines for kids"]),

    dict(id="ws-thunder-lightning", slug="thunder-lightning", concept="thunder", env="cloudcanyon", pillar="science-discoveries",
         title="Why Do We Hear Thunder After Lightning? ⚡ Light vs Sound | WonderSprouts",
         ytTitle="Why Do We Hear Thunder After Lightning? ⚡ Light vs Sound",
         question="Why do we hear thunder after lightning?", emoji="⚡", topicTag="ThunderAndLightning",
         bigQuestion="Why do we hear thunder after we see lightning?",
         objective="Explain that lightning heats air causing a boom (thunder) and that light travels much faster than sound.",
         vocab=("lightning", "A giant spark of electricity in a storm cloud."),
         hook=[("milo", "Zuzu, I saw lightning first, then heard thunder. Why?", "curious", "pointUp"),
               ("zuzu", "Let's time the flash and the sound!", "excited", "point")],
         body=[("tilly", "Lightning is a giant spark of electricity in a storm cloud.", "explaining", "pointUp"),
               ("tilly", "It heats the air in a flash, and the air booms outward.", "explaining", "explain"),
               ("tilly", "That boom is thunder! Light travels much faster than sound.", "explaining", "point"),
               ("tilly", "So we see the lightning first, then hear the thunder later.", "happy", "explain"),
               ("tilly", "Quick question! Which reaches us first: light or sound?", "curious", "think"),
               ("tilly", "Light! That is why lightning comes before thunder.", "excited", "armsUp")],
         pause=("Which reaches us first: light or sound?", "LIGHT!", None),
         cues={"a": 1, "b": 3, "c": 4},
         labels=[("top", "Lightning is a giant electric spark", 1, None, "#6B4E9B"),
                 ("bottom", "Thunder is the sound of air booming outward", 3, 4, "#3E8FD6"),
                 ("bottom", "Light is much faster than sound!", 4, None, "#2F8F4E")],
         outro=[("milo", "Light first, thunder later — light is faster!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "thunder comes after lightning!"],
         summary="Lightning makes the air boom — that boom is thunder! Light reaches us much faster than sound, so we see lightning first.",
         tags=["thunder and lightning for kids", "why thunder after lightning", "lightning", "sound for kids", "weather for kids"]),

    dict(id="ws-moon-phases", slug="moon-phases", concept="moon_phases", env="cloudcanyon", pillar="space-astronomy",
         title="Why Does the Moon Change Shape? 🌙 Moon Phases | WonderSprouts",
         ytTitle="Why Does the Moon Change Shape? 🌙 Moon Phases",
         question="Why does the Moon change shape?", emoji="🌙", topicTag="MoonPhases",
         bigQuestion="Why does the Moon change shape?",
         objective="Explain that the Moon reflects sunlight, half is always lit, and we see different lit parts as it orbits Earth.",
         vocab=("reflect", "When light bounces off something instead of passing through it."),
         hook=[("zuzu", "Milo! The Moon was a thin slice last night. Where did the rest go?", "curious", "pointUp"),
               ("milo", "It didn't disappear. Let's watch the Moon go around Earth!", "excited", "point")],
         body=[("tilly", "The Moon does not make its own light. It reflects sunlight.", "explaining", "pointUp"),
               ("tilly", "Sunlight always lights up half of the Moon.", "explaining", "point"),
               ("tilly", "As the Moon travels around Earth, we see different amounts of that lit half.", "explaining", "explain"),
               ("tilly", "That is why the Moon looks like a thin slice or a full circle.", "happy", "explain"),
               ("tilly", "Quick question! What gives the Moon its light?", "curious", "think"),
               ("tilly", "The Sun! We see the lit part of the Moon from Earth.", "excited", "armsUp")],
         pause=("What gives the Moon its light?", "THE SUN!", None),
         cues={"a": 1, "b": 3, "c": 5},
         labels=[("top", "The Moon reflects light from the Sun", 1, None, "#6B4E9B"),
                 ("bottom", "As it orbits Earth, we see different lit parts", 3, 5, "#3E8FD6"),
                 ("bottom", "Half is always lit — we see it at different angles!", 6, None, "#2F8F4E")],
         outro=[("zuzu", "The Moon just shows us different lit parts!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "the Moon changes shape!"],
         summary="The Moon reflects sunlight. Half of it is always lit, and as it orbits Earth we see different lit parts — that's Moon phases!",
         tags=["moon phases for kids", "why does the moon change shape", "moon for kids", "space for kids", "astronomy for kids"]),

    dict(id="ws-maglev-magnets", slug="maglev-magnets", concept="magnets", env="hangar", pillar="machines-engineering",
         title="How Do Magnets Move a Train? 🧲 Maglev Magic | WonderSprouts",
         ytTitle="How Do Magnets Move a Train? 🧲 Maglev Magic",
         question="How do magnets move a train?", emoji="🧲", topicTag="MagnetsForKids",
         bigQuestion="How do magnets move a train without wheels?",
         objective="Explain that magnets attract and repel, that maglev trains float on magnetic force, and changing electromagnets push/pull the train forward.",
         vocab=("magnet", "An object that can pull or push certain metals and other magnets."),
         hook=[("zuzu", "Milo! This train has no wheels. How does it move?", "curious", "point"),
               ("milo", "Magnets! Let's see how they push and pull!", "excited", "think")],
         body=[("tilly", "Magnets can pull toward each other, or push away.", "explaining", "explain"),
               ("tilly", "The train floats above the track on strong magnets.", "excited", "pointUp"),
               ("tilly", "Because it floats, there is almost no friction.", "explaining", "explain"),
               ("tilly", "A computer changes the magnets along the track very fast.", "explaining", "point"),
               ("tilly", "They push and pull the train forward, step by step.", "explaining", "explain"),
               ("tilly", "Quick question! Do magnets only pull, or can they also push?", "curious", "think"),
               ("tilly", "Both! Magnets push and pull the train along the track.", "excited", "armsUp")],
         pause=("Do magnets only pull, or can they also push?", "PUSH AND PULL!", None),
         cues={"a": 1, "b": 2, "c": 5},
         labels=[("top", "Magnets can pull or push", 1, None, "#E8503A"),
                 ("bottom", "The train floats on magnetic force", 2, 4, "#177E78"),
                 ("bottom", "Changing magnets push and pull it forward", 5, 6, "#3E8FD6"),
                 ("bottom", "Magnets both push and pull!", 7, None, "#2F8F4E")],
         outro=[("zuzu", "Magnets push and pull the train forward!", "excited", "wave"),
                ("milo", CTA, "excited", "wave")],
         questionLines=["Now you know how", "magnets move a train!"],
         summary="Magnets can push and pull. Maglev trains float on magnetic force and use changing magnets to zoom forward with almost no friction!",
         tags=["how do magnets move a train", "maglev for kids", "magnets for kids", "how trains work", "science for kids"]),

    dict(id="ws-soap-clean", slug="soap-clean", concept="soap", env="windtunnel", pillar="science-discoveries",
         title="How Does Soap Clean? 🫧 The Dirty Secret | WonderSprouts",
         ytTitle="How Does Soap Clean? 🫧 The Dirty Secret",
         question="How does soap clean?", emoji="🫧", topicTag="HowSoapWorks",
         bigQuestion="How does soap wash dirt away?",
         objective="Explain that soap molecules have a water-loving head and a dirt-loving tail that grabs dirt so water can rinse it away.",
         vocab=("molecule", "A very tiny building block that makes up everything around us."),
         hook=[("milo", "Tilly! How does soap wash away all this dirt?", "curious", "point"),
               ("tilly", "Let's zoom in on a soap bubble and see!", "excited", "pointUp")],
         body=[("tilly", "Soap molecules have a water-loving head and a dirt-loving tail.", "explaining", "explain"),
               ("tilly", "The tails grab the dirt, while the heads face the water.", "explaining", "point"),
               ("tilly", "Water pulls the heads, and the dirt lifts off with them.", "excited", "pointUp"),
               ("tilly", "Rinsing carries the surrounded dirt away. Clean hands!", "happy", "explain"),
               ("tilly", "Quick question! Which end of soap grabs the dirt?", "curious", "think"),
               ("tilly", "The dirt-loving tail! Water rinses it all away.", "excited", "armsUp")],
         pause=("Which end of soap grabs the dirt?", "THE TAIL!", None),
         cues={"a": 1, "b": 2, "c": 4},
         labels=[("top", "Soap molecules have a head and a tail", 1, None, "#177E78"),
                 ("bottom", "Tails grab dirt; heads face the water", 2, 4, "#3E8FD6"),
                 ("bottom", "Water rinses the dirt away!", 4, None, "#2F8F4E")],
         outro=[("milo", "Soap grabs dirt and water rinses it away!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know how", "soap gets you clean!"],
         summary="Soap molecules have a water-loving head and a dirt-loving tail. Tails grab the dirt, and water rinses it all away!",
         tags=["how does soap clean", "how soap works for kids", "soap bubbles", "germs for kids", "science for kids"]),

    dict(id="ws-ice-floats", slug="ice-floats", concept="ice_float", env="windtunnel", pillar="science-discoveries",
         title="Why Does Ice Float? 🧊 Water's Special Trick | WonderSprouts",
         ytTitle="Why Does Ice Float? 🧊 Water's Special Trick",
         question="Why does ice float?", emoji="🧊", topicTag="WhyIceFloats",
         bigQuestion="Why does ice float on water?",
         objective="Explain that water expands when it freezes into a more open arrangement, making ice less dense than liquid water so it floats.",
         vocab=("float", "To stay on top of a liquid instead of sinking."),
         hook=[("zuzu", "Milo! My ice cube floats in my drink. Why?", "curious", "point"),
               ("milo", "Water is special when it freezes. Let's look!", "excited", "pointUp")],
         body=[("tilly", "Liquid water molecules snuggle closely together.", "explaining", "point"),
               ("tilly", "When water freezes, its molecules line up with space between them.", "explaining", "explain"),
               ("tilly", "So ice takes up a little more space than the same water.", "explaining", "point"),
               ("tilly", "That makes ice lighter than water for its size, so it floats!", "excited", "pointUp"),
               ("tilly", "Quick question! Why does ice float on water?", "curious", "think"),
               ("tilly", "Right! Ice is lighter than water for the same amount of space.", "excited", "armsUp")],
         pause=("Why does ice float on water?", "LIGHTER FOR ITS SIZE!", None),
         cues={"a": 1, "b": 3, "c": 2},
         labels=[("top", "Ice molecules line up with spaces between them", 2, None, "#3E8FD6"),
                 ("bottom", "Liquid water molecules sit close together", 1, 2, "#177E78"),
                 ("bottom", "Ice takes more space for the same weight", 3, 6, "#3E8FD6"),
                 ("bottom", "Less weight in the same space makes ice float!", 6, None, "#2F8F4E")],
         outro=[("zuzu", "Ice floats because it's lighter than water for its size!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "ice floats!"],
         summary="Water expands when it freezes! Ice takes more space for the same weight, so it floats on top of liquid water.",
         tags=["why does ice float", "water density for kids", "ice for kids", "science at home", "science for kids"]),

    dict(id="ws-bird-beaks", slug="bird-beaks", concept="bird_beaks", env="meadow", pillar="animals-dinosaurs",
         title="Why Do Birds Have Beaks Like Tools? 🐦 Crack, Probe, Scoop! | WonderSprouts",
         ytTitle="Why Do Birds Have Beaks Like Tools? 🐦 Crack, Probe, Scoop!",
         question="Why do birds have beaks like tools?", emoji="🐦", topicTag="BirdBeaks",
         bigQuestion="Why do birds have so many different beak shapes?",
         objective="Explain that beak shape matches a bird's diet: hooked beaks crack seeds, long bills probe, flat bills scoop.",
         vocab=("beak", "The hard part of a bird's mouth that helps it eat."),
         hook=[("milo", "Tilly! Why do birds have so many different beak shapes?", "curious", "point"),
               ("tilly", "Every beak is like a special tool. Let's look!", "excited", "pointUp")],
         body=[("tilly", "Some birds have strong, hooked beaks for cracking nuts and seeds.", "explaining", "point"),
               ("tilly", "Others have long, thin beaks for probing mud and flowers.", "explaining", "explain"),
               ("tilly", "Some have flat bills for scooping up water and mud.", "explaining", "point"),
               ("tilly", "Each beak helps its bird find and eat the food it needs.", "happy", "explain"),
               ("tilly", "Quick question! Why does a bird need a special beak?", "curious", "think"),
               ("tilly", "Its beak works like a tool for the food it eats!", "excited", "armsUp")],
         pause=("Why does a bird need a special beak?", "FOR ITS FOOD!", None),
         cues={"a": 1, "b": 2, "c": 3},
         labels=[("top", "Different beaks are like different tools", 1, None, "#C9861A"),
                 ("bottom", "Hooked beaks crack nuts and seeds", 1, 2, "#E8503A"),
                 ("bottom", "Long beaks probe for food", 2, 3, "#3E8FD6"),
                 ("bottom", "Flat bills scoop up water and mud", 3, 4, "#177E78"),
                 ("bottom", "Every beak fits its special job!", 6, None, "#2F8F4E")],
         outro=[("milo", "Crack, probe, scoop — beaks are tools!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "beaks are like tools!"],
         summary="Strong hooked beaks crack seeds, long beaks probe, and flat bills scoop. Every bird's beak is a tool for the food it eats!",
         tags=["bird beaks for kids", "why birds have different beaks", "birds for kids", "animal adaptations", "science for kids"]),

    dict(id="ws-trex-arms", slug="trex-arms", concept="trex_arms", env="meadow", pillar="animals-dinosaurs",
         title="How Did T. rex Use Tiny Arms? 🦖 Short but Strong! | WonderSprouts",
         ytTitle="How Did T. rex Use Tiny Arms? 🦖 Short but Strong!",
         question="How did T. rex use tiny arms?", emoji="🦖", topicTag="TRexForKids",
         bigQuestion="How did T. rex use its tiny arms?",
         objective="Explain that T. rex arms were short but muscular and may have helped grip or hold small prey close to its jaws, while noting scientists still study this.",
         vocab=("prey", "An animal that another animal hunts for food."),
         hook=[("zuzu", "Milo! T. rex had tiny arms. What were they for?", "curious", "point"),
               ("milo", "They look small, but they were strong! Let's see!", "excited", "pointUp")],
         body=[("tilly", "T. rex had very short arms, but they were muscular.", "explaining", "point"),
               ("tilly", "Scientists think the arms may have gripped and held small prey close.", "explaining", "explain"),
               ("tilly", "They may have helped keep food steady near those giant jaws.", "explaining", "point"),
               ("tilly", "Scientists still study the arms, because nobody saw T. rex use them.", "curious", "think"),
               ("tilly", "Quick question! What could the tiny arms help T. rex do?", "curious", "think"),
               ("tilly", "Grip and hold! Short, strong arms may have helped hold food close.", "excited", "armsUp")],
         pause=("What could the tiny arms help T. rex do?", "GRIP AND HOLD!", None),
         cues={"a": 1, "b": 2, "c": 3},
         labels=[("top", "T. rex arms were tiny but very strong", 1, None, "#2F8F4E"),
                 ("bottom", "Short arms may have helped grip and hold small prey", 2, 3, "#C9861A"),
                 ("bottom", "Food stayed close to those giant jaws", 3, 4, "#177E78"),
                 ("bottom", "Strong arm muscles could grip and hold!", 6, None, "#2F8F4E")],
         outro=[("zuzu", "Tiny arms, big jaws — maybe gripped food close!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know more", "about T. rex arms!"],
         summary="T. rex had tiny but muscular arms. Scientists think they may have helped grip and hold small prey close to those giant jaws!",
         tags=["t rex for kids", "tyrannosaurus rex arms", "dinosaurs for kids", "dinosaur facts", "science for kids"]),

    dict(id="ws-octopus-hearts", slug="octopus-hearts", concept="octopus_hearts", env="coast", pillar="animals-dinosaurs",
         title="Why Do Octopuses Have Three Hearts? 🐙 Blue Blood! | WonderSprouts",
         ytTitle="Why Do Octopuses Have Three Hearts? 🐙 Blue Blood!",
         question="Why do octopuses have three hearts?", emoji="🐙", topicTag="OctopusFacts",
         bigQuestion="Why does an octopus have three hearts?",
         objective="Explain the roles of the two gill (branchial) hearts and one systemic heart, and that octopus blood is blue due to copper-based hemocyanin.",
         vocab=("gills", "Body parts that take oxygen from water so an animal can breathe."),
         hook=[("milo", "Tilly! Did you know an octopus has three hearts?", "curious", "point"),
               ("tilly", "Three? Let's see what each heart does!", "excited", "think")],
         body=[("tilly", "Two of the hearts sit near the octopus's gills.", "explaining", "point"),
               ("tilly", "They pump blood to the gills to pick up oxygen from the water.", "explaining", "explain"),
               ("tilly", "The third heart pumps that oxygen-rich blood around the body.", "explaining", "pointUp"),
               ("tilly", "Fun fact: an octopus has blue blood because it uses copper!", "excited", "point"),
               ("tilly", "Quick question! How many hearts does an octopus have?", "curious", "think"),
               ("tilly", "Three hearts! Two send blood to the gills, one to the body.", "excited", "armsUp")],
         pause=("How many hearts does an octopus have?", "THREE!", None),
         cues={"a": 1, "b": 2, "c": 3},
         labels=[("top", "An octopus has three hearts!", 1, None, "#6B4E9B"),
                 ("bottom", "Two hearts pump blood to the gills for oxygen", 2, 3, "#3E8FD6"),
                 ("bottom", "One heart pumps oxygen-rich blood to the body", 3, 4, "#E8503A"),
                 ("bottom", "Two to the gills, one to the body — three hearts!", 6, None, "#2F8F4E")],
         outro=[("milo", "Three hearts and blue blood — how cool!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "octopuses have three hearts!"],
         summary="Two hearts pump blood to the gills for oxygen, and one pumps it around the body. Plus, copper makes octopus blood blue!",
         tags=["octopus facts for kids", "why do octopuses have three hearts", "octopus for kids", "ocean animals", "science for kids"]),

    dict(id="ws-rocket-no-wings", slug="rocket-no-wings", concept="rocket", env="winglab", pillar="space-astronomy",
         title="How Does a Rocket Fly Without Wings? 🚀 Push Down, Go Up! | WonderSprouts",
         ytTitle="How Does a Rocket Fly Without Wings? 🚀 Push Down, Go Up!",
         question="How does a rocket fly without wings?", emoji="🚀", topicTag="RocketsForKids",
         bigQuestion="How does a rocket leave Earth without wings?",
         objective="Explain action and reaction: rockets push hot gas down and the gas pushes the rocket up; small engines steer in space.",
         vocab=("fuel", "Something that burns to give a rocket or engine power."),
         hook=[("milo", "Tilly! How does a rocket go to space with no wings?", "curious", "pointUp"),
               ("tilly", "It does not need wings. It pushes gas down! Let's see!", "excited", "point")],
         body=[("tilly", "A rocket burns fuel and shoots hot gas downward very fast.", "explaining", "pointUp"),
               ("tilly", "The gas pushes the rocket up in the opposite direction.", "explaining", "point"),
               ("tilly", "That is action and reaction: push down, get pushed up!", "excited", "explain"),
               ("tilly", "Once in space, it moves forward and can steer with small engines.", "explaining", "explain"),
               ("tilly", "Quick question! Which way does a rocket push hot gas?", "curious", "think"),
               ("tilly", "Down! The gas pushes back up, and the rocket climbs!", "excited", "armsUp")],
         pause=("Which way does a rocket push hot gas?", "DOWN!", None),
         cues={"a": 1, "b": 1, "c": 2},
         labels=[("top", "A rocket pushes hot gas down — fast!", 1, None, "#E8503A"),
                 ("bottom", "The gas pushes the rocket up — action and reaction!", 2, 4, "#177E78"),
                 ("bottom", "Small engines steer it in space", 4, 5, "#3E8FD6"),
                 ("bottom", "Push down, rocket goes up!", 6, None, "#2F8F4E")],
         outro=[("milo", "Push gas down, rocket goes up!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know how", "rockets fly without wings!"],
         summary="Rockets push hot gas down, and the gas pushes the rocket up — action and reaction! No wings needed to reach space.",
         tags=["how do rockets work", "rockets for kids", "newtons third law for kids", "space for kids", "science for kids"]),

    dict(id="ws-mars-red", slug="mars-red", concept="mars_red", env="winglab", pillar="space-astronomy",
         title="Why Is Mars Red? 🔴 The Rusty Planet Secret | WonderSprouts",
         ytTitle="Why Is Mars Red? 🔴 The Rusty Planet Secret",
         question="Why is Mars red?", emoji="🔴", topicTag="MarsForKids",
         bigQuestion="Why is Mars called the Red Planet?",
         objective="Explain that Mars has iron-rich dusty soil and iron oxides (rust) make the dust reddish-orange.",
         vocab=("rust", "A reddish coating that forms when iron mixes with oxygen."),
         hook=[("zuzu", "Milo! Mars is called the Red Planet. Why is it red?", "curious", "pointUp"),
               ("milo", "Let's zoom in on its dusty ground!", "excited", "point")],
         body=[("tilly", "Mars is covered in dusty soil that is rich in iron.", "explaining", "point"),
               ("tilly", "When iron meets oxygen, it makes rust — just like an old bike.", "explaining", "explain"),
               ("tilly", "On Mars, that rusty dust gets blown all over the planet.", "explaining", "point"),
               ("tilly", "The rusty dust reflects red and orange light to our eyes.", "happy", "explain"),
               ("tilly", "Quick question! What makes the dust on Mars look red?", "curious", "think"),
               ("tilly", "Rust! Iron and oxygen make the red dust.", "excited", "armsUp")],
         pause=("What makes the dust on Mars look red?", "RUST!", None),
         cues={"a": 1, "b": 2, "c": 4},
         labels=[("top", "Mars has lots of iron in its dusty soil", 1, None, "#E8503A"),
                 ("bottom", "Iron plus oxygen makes rust", 2, 4, "#C9861A"),
                 ("bottom", "Rusty dust makes Mars look red!", 4, None, "#2F8F4E")],
         outro=[("zuzu", "Mars looks red because of rusty dust!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "Mars looks red!"],
         summary="Mars is covered in iron-rich dust. When iron meets oxygen it makes rust, and that rusty dust makes Mars look red!",
         tags=["why is mars red", "mars for kids", "red planet", "space for kids", "science for kids"]),

    dict(id="ws-waves-beach", slug="waves-beach", concept="waves", env="coast", pillar="nature-oceans",
         title="Why Do Waves Roll Onto the Beach? 🌊 Wind, Energy and Circles | WonderSprouts",
         ytTitle="Why Do Waves Roll Onto the Beach? 🌊 Wind, Energy and Circles",
         question="Why do waves roll onto the beach?", emoji="🌊", topicTag="OceanWaves",
         bigQuestion="Why do waves roll onto the beach?",
         objective="Explain that wind transfers energy to water, waves travel toward shore while water moves in circles, and waves curl and break in shallow water.",
         vocab=("wave", "A moving swell of water that carries energy across the sea."),
         hook=[("milo", "Tilly! Why do waves keep rolling onto the beach?", "curious", "point"),
               ("tilly", "The wind is pushing the water. Let's watch!", "excited", "pointUp")],
         body=[("tilly", "Wind blows across the ocean and pushes the top of the water.", "explaining", "explain"),
               ("tilly", "This makes waves that travel across the sea toward the shore.", "explaining", "point"),
               ("tilly", "In a wave, the water moves in circles and passes energy along.", "explaining", "explain"),
               ("tilly", "Near the beach the bottom slows down, so the wave curls and breaks!", "excited", "pointUp"),
               ("tilly", "Quick question! What carries energy across the ocean?", "curious", "think"),
               ("tilly", "A wave! It carries energy toward the beach.", "excited", "armsUp")],
         pause=("What carries energy across the ocean?", "A WAVE!", None),
         cues={"a": 1, "b": 2, "c": 3},
         labels=[("top", "Wind pushes the top of the water", 1, None, "#177E78"),
                 ("bottom", "Wind starts the wave", 1, 3, "#3E8FD6"),
                 ("bottom", "The water itself mostly moves in circles", 3, 4, "#177E78"),
                 ("bottom", "In shallow water the wave slows and curls!", 4, 5, "#C9861A"),
                 ("bottom", "A wave carries energy to the beach!", 6, None, "#2F8F4E")],
         outro=[("milo", "Wind makes waves that carry energy to the beach!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "waves roll to the beach!"],
         summary="Wind pushes the water and makes waves. The water mostly moves in circles while the wave carries energy to the shore!",
         tags=["why do waves roll to the beach", "ocean waves for kids", "how waves work", "beach for kids", "science for kids"]),

    dict(id="ws-trees-drink", slug="trees-drink", concept="trees_drink", env="meadow", pillar="nature-oceans",
         title="How Do Trees Drink Water? 🌳 Roots, Trunks and Leaves | WonderSprouts",
         ytTitle="How Do Trees Drink Water? 🌳 Roots, Trunks and Leaves",
         question="How do trees drink water?", emoji="🌳", topicTag="TreesForKids",
         bigQuestion="How does a tall tree drink water from the ground?",
         objective="Explain root absorption, upward transport through xylem tubes in the trunk, and transpiration pull from leaves.",
         vocab=("roots", "The parts of a plant that grow underground and soak up water."),
         hook=[("zuzu", "Milo! How does a tall tree drink water from the ground?", "curious", "pointUp"),
               ("milo", "Let's look inside the roots and trunk!", "excited", "point")],
         body=[("tilly", "Roots soak up water from tiny spaces in the soil.", "explaining", "point"),
               ("tilly", "Tiny tubes inside the trunk carry that water upward.", "explaining", "explain"),
               ("tilly", "As water evaporates from the leaves, more water is pulled up.", "explaining", "pointUp"),
               ("tilly", "The water reaches the leaves and helps the tree make food.", "happy", "explain"),
               ("tilly", "Quick question! Which part of the tree soaks up water?", "curious", "think"),
               ("tilly", "The roots! Then water travels up the trunk to the leaves.", "excited", "armsUp")],
         pause=("Which part of the tree soaks up water?", "THE ROOTS!", None),
         cues={"a": 1, "b": 2, "c": 4},
         labels=[("top", "Roots soak up water from the soil", 1, None, "#2F8F4E"),
                 ("bottom", "Water hides in tiny spaces in the soil", 1, 2, "#177E78"),
                 ("bottom", "Tiny tubes in the trunk carry water up", 2, 4, "#3E8FD6"),
                 ("bottom", "Water reaches the leaves!", 4, None, "#2F8F4E")],
         outro=[("zuzu", "Roots drink, trunk carries, leaves use the water!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know how", "trees drink water!"],
         summary="Roots soak up water from the soil. Tiny tubes inside the trunk carry it up to the leaves, where it helps make food!",
         tags=["how do trees drink water", "trees for kids", "roots for kids", "plants for kids", "science for kids"]),

    dict(id="ws-sea-salty", slug="sea-salty", concept="sea_salty", env="coast", pillar="nature-oceans",
         title="Why Is the Sea Salty? 🌊 Rivers, Rain and the Sun | WonderSprouts",
         ytTitle="Why Is the Sea Salty? 🌊 Rivers, Rain and the Sun",
         question="Why is the sea salty?", emoji="🌊", topicTag="WhyIsTheSeaSalty",
         bigQuestion="Why is the sea salty while rivers are not?",
         objective="Explain that rain slowly dissolves salts from rocks, rivers carry them to the sea, and evaporation leaves salts behind.",
         vocab=("evaporate", "When a liquid warms up and turns into vapor in the air."),
         hook=[("milo", "Tilly! Why is the sea salty but the river is not?", "curious", "point"),
               ("tilly", "Rain and rivers have a secret job. Let's follow the salt!", "excited", "think")],
         body=[("tilly", "Rain water is fresh, but it slowly wears down rocks on land.", "explaining", "point"),
               ("tilly", "Rivers carry tiny amounts of salt from the rocks to the sea.", "explaining", "explain"),
               ("tilly", "The Sun warms the sea and evaporates the water into vapor.", "explaining", "pointUp"),
               ("tilly", "The salt stays behind, so the sea gets saltier and saltier.", "explaining", "point"),
               ("tilly", "Quick question! What stays behind when sea water evaporates?", "curious", "think"),
               ("tilly", "Salt! Water rises as vapor, but the salt stays in the sea.", "excited", "armsUp")],
         pause=("What stays behind when sea water evaporates?", "SALT!", None),
         cues={"a": 1, "b": 2, "c": 3},
         labels=[("top", "Rivers carry tiny bits of salt to the sea", 2, None, "#3E8FD6"),
                 ("bottom", "Rain wears down rocks and rivers carry the salt", 1, 2, "#C9861A"),
                 ("bottom", "The Sun evaporates water, but salt stays behind", 3, 6, "#177E78"),
                 ("bottom", "Salt builds up in the sea over a very long time!", 6, None, "#2F8F4E")],
         outro=[("milo", "Rivers bring salt, the Sun takes water — the sea gets salty!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "the sea is salty!"],
         summary="Rivers carry a little salt from rocks to the sea. The Sun evaporates the water, but the salt stays behind — so the sea is salty!",
         tags=["why is the sea salty", "ocean salt for kids", "water cycle for kids", "ocean for kids", "science for kids"]),

    dict(id="ws-birds-sing", slug="birds-sing", concept="birds_sing", env="meadow", pillar="animals-dinosaurs",
         title="Why Do Birds Sing? 🐦 Songs for Home and Friends | WonderSprouts",
         ytTitle="Why Do Birds Sing? 🐦 Songs for Home and Friends",
         question="Why do birds sing?", emoji="🐦", topicTag="WhyDoBirdsSing",
         bigQuestion="Why do birds sing?",
         objective="Explain that birds sing to defend territory and attract mates, and some calls contact chicks or warn of danger.",
         vocab=("territory", "An area that an animal guards as its own home."),
         hook=[("zuzu", "Milo! Why do birds sing so loudly in the morning?", "curious", "pointUp"),
               ("milo", "Let's listen and find out what they are saying!", "excited", "think")],
         body=[("tilly", "Birds sing to tell other birds, 'This is my home!'", "explaining", "point"),
               ("tilly", "Their songs also help them find a mate.", "explaining", "explain"),
               ("tilly", "Some birds make calls to their chicks or to warn of danger.", "explaining", "point"),
               ("tilly", "Each kind of bird has its own special song.", "happy", "explain"),
               ("tilly", "Quick question! What is one reason birds sing?", "curious", "think"),
               ("tilly", "To find a mate — and to tell others, 'This is my home!'", "excited", "armsUp")],
         pause=("What is one reason birds sing?", "TO FIND A MATE!", None),
         cues={"a": 1, "b": 1, "c": 2},
         labels=[("top", "Birds sing to say: this is my home!", 1, None, "#177E78"),
                 ("bottom", "Songs also help birds find a mate", 2, 3, "#3E8FD6"),
                 ("bottom", "Some calls contact chicks or warn of danger", 3, 4, "#C9861A"),
                 ("bottom", "Each kind of bird has its own song", 4, 5, "#6B4E9B"),
                 ("bottom", "Songs say: this is my home, and come find me!", 6, None, "#2F8F4E")],
         outro=[("zuzu", "Birds sing to find mates and protect their home!", "excited", "wave"),
                ("tilly", CTA, "excited", "wave")],
         questionLines=["Now you know why", "birds sing!"],
         summary="Birds sing to say 'this is my home!' and to find a mate. Some songs also call chicks or warn of danger.",
         tags=["why do birds sing", "bird songs for kids", "birds for kids", "animal behavior", "science for kids"]),
]


def main():
    assert len(TOPICS) == 18, len(TOPICS)
    ids = [t["id"] for t in TOPICS]
    assert len(set(ids)) == len(ids)
    copy = {"brand": {"name": "WonderSprouts", "tagline": TAGLINE, "audience": "curious kids ages 4–8 and their grown-ups"}, "episodes": {}}
    for i, t in enumerate(TOPICS, start=1):
        spec = build_spec(i, t)
        with open(os.path.join(SPECS, f"{t['id']}.json"), "w", encoding="utf-8") as f:
            json.dump(spec, f, indent=2, ensure_ascii=False)
        copy["episodes"][t["id"]] = build_copy(spec, t)
        lines = [f"# {t['title']}", "", f"- productionId: `{t['id']}` · short · 9:16 · WonderSprouts", f"- Big question: {t['bigQuestion']}", ""]
        for sc in spec["scenes"]:
            lines.append(f"## {sc['id']} ({sc['type']}, {sc['environment']}, mood={sc['music']['mood']})")
            if sc["type"] == "concept":
                lines.append(f"- concept: `{sc['concept']}`; cues: " + ", ".join(f"{c['kind']}←{c['at']}" for c in sc["cues"]))
                for lb in sc["labels"]:
                    lines.append(f"- label [{lb['slot']}] {lb['at']}→{lb.get('until','end')}: {lb['text']}")
            for b in sc["beats"]:
                if b["kind"] == "say":
                    ans = f" → badge: {b['answer']}" if b.get("answer") else ""
                    lines.append(f"- **{b['speaker'].upper()}**: {b['text']}{ans}")
                elif b["kind"] == "pause":
                    lines.append(f"- *(PAUSE {b['dur']}s — {b['prompt']})*")
            lines.append("")
        with open(os.path.join(DOCS, f"{t['id']}.md"), "w", encoding="utf-8") as f:
            f.write("\n".join(lines))
        print("wrote", t["id"])
    with open(COPY_PATH, "w", encoding="utf-8") as f:
        json.dump(copy, f, indent=2, ensure_ascii=False)
    print("wrote", COPY_PATH)


if __name__ == "__main__":
    main()
