# Storyboard — How Do Airplanes Fly? ✈️ The Case of the Wobbly Wing | Tiny Encounters

- Production: `airplanes-long` (long, 16:9, 1920x1080 @ 30 fps)
- Audience: ages 4–8, made for kids

## Scene `s01_title` — title_card · environment: meadow · mood: playful

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_open` | zuzu | Welcome to Tiny Encounters! | excited, wave |

## Scene `s02_paperplane` — story · environment: meadow · mood: curious

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_p1` | milo | Oh no! My paper airplane keeps wobbling and diving! | worried, explain |
| 2 | say `l_p2` | tilly | Hmm. Big question, Milo. Why do some airplanes fly so smoothly? | curious, think |
| 3 | say `l_p3` | zuzu | And how does a giant metal airplane stay up in the sky? | excited, point |
| 4 | say `l_p4` | milo | Captain Gale is flying us to the Sky Show today. She will know! | curious, pointUp |
| 5 | say `l_p5` | tilly | Then let's ask her. Today's big question is: how do airplanes fly? | happy, explain |

## Scene `s03_hangar` — story · environment: hangar · mood: curious

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_g1` | gale | Ahoy, little explorers! Ready for the Big Sky Show? | happy, wave |
| 2 | say `l_g2` | milo | Captain Gale, how does our airplane stay up? It is so heavy! | curious, point |
| 3 | say `l_g3` | gale | Aha! A wonderful question. Every airplane uses four special helpers. Let's find them in the sky! | happy, explain |
| 4 | say `l_g4` | zuzu | Zoom lens ready! Let's go! | excited, armsUp |

## Scene `s04_four_forces` — four_forces · environment: cloudcanyon · mood: adventure
- Cues: lift←line:l_f1, weight←line:l_w1, thrust←line:l_t1, drag←line:l_d1, balance←line:l_b1, steady←line:l_b2

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_f1` | tilly | Look! The Skyhopper is flying high. First helper: LIFT. The wings push the airplane up. | explaining, pointUp |
| 2 | say `l_w1` | milo | And what pulls it down? Something is pulling, I can feel it! | curious, point |
| 3 | say `l_w2` | tilly | That is WEIGHT. Gravity pulls the airplane down toward the ground. | happy, explain |
| 4 | say `l_t1` | zuzu | And this red arrow? Something is pushing the Skyhopper forward! | excited, point |
| 5 | say `l_t2` | tilly | That is THRUST. The engine pushes the airplane forward, through the air! | explaining, explain |
| 6 | say `l_d1` | milo | Then why doesn't it zoom faster and faster? | thinking, think |
| 7 | say `l_d2` | tilly | Air pushes back! That is DRAG. It pushes backward, like invisible wind. | happy, explain |
| 8 | say `l_b1` | tilly | When LIFT equals WEIGHT, the airplane stays at the same height. When THRUST equals DRAG, it keeps the same speed. | explaining, explain |
| 9 | say `l_pf` | zuzu | Quick question! Which force pushes an airplane up? | curious, think |
| 10 | pause `p_four` | — | Which force pushes an airplane UP? (2.6s) | Pause and think! |
| 11 | say `l_b2` | milo | Yes! Lift equals weight, and thrust equals drag. That's steady flight! | excited, armsUp, answer=LIFT! |

## Scene `s05a_wing_lab` — wing_cutaway · environment: winglab · mood: curious
- Cues: airflow←line:l_wl1, pressureTop←line:l_wl3, pressureBelow←line:l_wl4, deflect←line:l_wl5, lift←line:l_wl6

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_wl1` | zuzu | Zoom lens on! We are looking inside a wing, right through the air! | excited, point |
| 2 | say `l_wl2` | tilly | A wing is shaped like a hill on top and flatter underneath. Watch the air split around it. | explaining, point |
| 3 | say `l_wl3` | tilly | The air flowing over the curved top moves faster. Faster air means lower pressure above the wing. | explaining, explain |
| 4 | say `l_wl4` | tilly | Under the wing, the air moves more slowly. Slower air means higher pressure below. | explaining, point |
| 5 | say `l_wl5` | tilly | So the higher pressure underneath pushes up. And the wing also tilts the air down behind it! | excited, pointUp |
| 6 | say `l_pw` | zuzu | Quick question! Which way does the wing push the air? | curious, think |
| 7 | pause `p_wing1` | — | Which way does the wing push the air? (2.4s) | Pause and think! |
| 8 | say `l_wl6` | milo | Down! The wing pushes air down, and the air pushes the wing up! That's lift! | excited, armsUp, answer=DOWN! |
| 9 | say `l_wl7` | tilly | Exactly! Both ideas work together: push air down, and faster air on top gives lower pressure. That is lift. | happy, explain |

## Scene `s05b_wing_more` — wing_cutaway · environment: winglab · mood: curious
- Cues: airflow←scene:start, pressureTop←scene:start, pressureBelow←scene:start, deflect←scene:start, lift←scene:start, stall←line:l_wl10, recover←line:l_wl11b

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_wl8` | milo | What about big wings and fast airplanes? Do they lift more? | curious, think |
| 2 | say `l_wl9` | tilly | Yes! Bigger wings, going faster, and a gentle tilt all make more lift. | explaining, pointUp |
| 3 | say `l_wl10` | zuzu | Uh-oh! What if the wing tilts too much? | worried, point |
| 4 | say `l_wl11` | tilly | Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift. | worried, explain |
| 5 | say `l_wl11b` | tilly | Pilots tilt the wing only a little. If it tilts too far, they level it out again! | happy, pointUp |
| 6 | say `l_wl12` | milo | Just a little tilt. Got it! | happy, pointUp |

## Scene `s06_propeller` — thrust_drag · environment: airfield · mood: adventure
- Cues: thrust←line:l_tp1, drag←line:l_tp4

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_tp1` | tilly | Now let's look at THRUST. The propeller spins and pushes air backward. | explaining, point |
| 2 | say `l_tp2` | milo | And the air pushes the airplane forward! | excited, point |
| 3 | say `l_pt` | zuzu | Quick question! What does a propeller push backward? | curious, think |
| 4 | pause `p_thrust1` | — | What does a propeller push backward? (2.4s) | Pause and think! |
| 5 | say `l_tp3` | zuzu | Air! The propeller pushes air backward! | excited, armsUp, answer=AIR! |
| 6 | say `l_tp4` | tilly | Yes! And air pushes back against the airplane too. That's DRAG. | happy, explain |
| 7 | say `l_tp5` | zuzu | Smooth shapes slide through the air with less drag! | excited, explain |
| 8 | say `l_tp6` | tilly | Big jet engines push hot gas backward too, so the airplane is pushed forward! | explaining, point |
| 9 | say `l_tp7` | milo | Thrust forward, drag backward. Got it! | happy, pointUp |

## Scene `s07_jet_lab` — thrust_drag · environment: windtunnel · mood: curious
- Cues: thrust←line:l_j1, drag←line:l_j3, steady←line:l_j4

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_j1` | tilly | Here is a jet engine up close. It takes in air, squeezes it, and burns fuel to make hot gas. | explaining, point |
| 2 | say `l_j2` | zuzu | And whoosh! The hot gas shoots out backward! | excited, point |
| 3 | say `l_j3` | tilly | Yes! And the air around the airplane still pushes back with drag. | happy, explain |
| 4 | say `l_j4` | tilly | When thrust equals drag, the airplane flies at a steady speed. | explaining, explain |
| 5 | say `l_j5` | milo | So thrust, drag, lift and weight all work together! | excited, armsUp |
| 6 | say `l_j6` | tilly | Every single flight! | happy, pointUp |

## Scene `s08_try_strip` — try_it · environment: meadow · mood: playful
- Cues: safety←line:l_safe1, blow←line:l_ts2, lift←line:l_ts3

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_safe1` | tilly | Safety first! Do this with a grown-up — blow away from people, and never walk or run with paper near your mouth! | explaining, stop |
| 2 | say `l_ts1` | tilly | Milo, let's try a test! Hold this strip of paper just under your mouth. | excited, wave |
| 3 | say `l_ts2` | tilly | Now blow gently across the top of the paper. | happy, point |
| 4 | say `l_ts3` | milo | Whoa! It lifted up! Why did it lift? | amazed, pointUp |
| 5 | say `l_ts4` | tilly | Watch! The fast air hugs the curve of the paper. It pushes less on top. | explaining, explain |
| 6 | say `l_ts4b` | tilly | So the air underneath pushes the paper up! That's lift, just like a wing! | excited, pointUp |
| 7 | say `l_ts5` | milo | I made lift with a piece of paper! | excited, armsUp |

## Scene `s09_try_plane` — try_it · environment: meadow · mood: playful
- Cues: safety←line:l_safe2, fix←line:l_tpl1b, throw←line:l_tpl2, tip←line:l_tpl3

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_safe2` | tilly | Safety first! Throw gently, away from people — and never at faces or eyes! | explaining, stop |
| 2 | say `l_tpl1` | tilly | Found it! One wing is bent up, so the air pushes it sideways and it wobbles. | curious, point |
| 3 | say `l_tpl1b` | tilly | Let's straighten both wings level, so the air flows smoothly on both sides! | happy, explain |
| 4 | say `l_tpl2` | milo | Ready? One, two, three, throw! | excited, point |
| 5 | say `l_tpl3` | tilly | Look! Level wings and a straight throw make it glide smoothly! | happy, point |
| 6 | say `l_tpl4` | zuzu | Zuzu measured it: super smooth glide! | excited, wave |
| 7 | say `l_tpl5` | milo | It works! The wobbly wing is fixed! | excited, armsUp |

## Scene `s10_skyshow` — story · environment: airfield · mood: celebrate

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_ss1` | gale | It's showtime! The Skyhopper is ready for takeoff. | excited, wave |
| 2 | say `l_ss2` | milo | Thrust first, right? The propeller pushes air back! | curious, point |
| 3 | say `l_ss3` | gale | Exactly. Faster and faster along the runway. Now the wings make lift! | happy, point |
| 4 | say `l_ss4` | tilly | Lift is bigger than weight. Up we go! | excited, pointUp |
| 5 | say `l_ss5` | zuzu | Wheels up! We're flying! | excited, armsUp |
| 6 | say `l_ss6` | gale | And see the tail? The elevator tips the nose up or down. The rudder points the nose left or right. | explaining, explain |
| 7 | say `l_ss7` | milo | I can see the whole ocean from up here! | amazed, wave |
| 8 | say `l_ss8` | tilly | Lift, weight, thrust, drag. All four helpers, working together! | happy, explain |
| 9 | say `l_ss9` | milo | The wobbly wing is fixed! Best sky show ever! | excited, armsUp |

## Scene `s11_recap` — recap_quiz · environment: cloudcanyon · mood: quiz

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_rc1` | tilly | What a flight! Let's remember our four helpers. LIFT pushes the airplane up. | happy, explain |
| 2 | say `l_rc2` | milo | WEIGHT pulls it down! | curious, point |
| 3 | say `l_rc3` | tilly | THRUST pushes it forward, and DRAG slows it down. | explaining, point |
| 4 | say `l_q1p` | zuzu | Quiz time! Which force pushes an airplane up? | curious, think |
| 5 | pause `p_q1` | — | Which force pushes an airplane UP? (2.6s) | Pause and think! |
| 6 | say `l_q1` | tilly | Lift! The wings make lift. | excited, armsUp, answer=LIFT! |
| 7 | say `l_q2p` | zuzu | Next! A propeller pushes air backward. Which way does the airplane go? | curious, think |
| 8 | pause `p_q2` | — | A propeller pushes air backward. Which way does the airplane go? (2.6s) | Pause and think! |
| 9 | say `l_q2` | tilly | Forward! The air pushes the airplane forward. | happy, point, answer=FORWARD! |
| 10 | say `l_q3p` | zuzu | Last one! Lift equals weight, and thrust equals drag. What does the airplane do? | curious, think |
| 11 | pause `p_q3` | — | Lift equals weight, and thrust equals drag. What does the airplane do? (2.6s) | Pause and think! |
| 12 | say `l_q3` | tilly | It flies steadily! Great job, explorers! | excited, pointUp, answer=STEADY FLIGHT! |

## Scene `s12_outro` — outro · environment: meadow · mood: celebrate

| # | Beat | Speaker | Line / Prompt | Direction |
|---|------|---------|----------------|-----------|
| 1 | say `l_o1` | milo | Wonder on, explorers! What do rockets push down to zoom up into space? | excited, wave |
| 2 | say `l_o2` | tilly | Ask a grown-up to follow Tiny Encounters, for more big discoveries! | happy, wave |
| 3 | say `l_o3` | zuzu | See you next time, explorers! | excited, wave |
