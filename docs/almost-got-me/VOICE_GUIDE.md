# Voice guide: ElevenLabs, voice VCgLBmBjldJmfphyB8sZ

Config: voice.json. Model eleven_v4. Generate with pipeline/tts_eleven.py, one file per line.

- Start with stability 0.5, similarity 0.75. For a flat read lower stability to 0.4; if the voice drifts raise it to 0.6.
- v4 has no speed or style slider and no SSML break tags. Control pace with punctuation and "...".
- Audio tags go just before the words they change: [whispers] [sighs] [exhales] [curious] [excited]
  [sarcastic] [mischievously] [laughs] [crying]. One per change of emotion.
- CAPITALS stress a word. At most one or two per line.
- Write numbers and symbols as words.
- Captions use the text with tags removed (lines.json "text"). Send only "tts" to ElevenLabs.
- Listen to every line. If a tag is read aloud or becomes a sound effect, reword it and regenerate that line only.
- To retake a line, delete its mp3 or change its seed.
- Sources: elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices and
  elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps
