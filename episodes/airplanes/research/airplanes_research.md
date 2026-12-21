# "How Do Airplanes Fly?" - Science Research Brief

**Channel:** Tiny Encounters 2.0 (original educational animation, ages 4-8)
**Pilot episode:** How Do Airplanes Fly? (5-8 min long-form + two 30-60 s vertical Shorts: LIFT; THRUST & DRAG / WINGS)
**Research collected:** 2026-12-21
**Companion data file:** `claims.json` (same folder) - claim IDs `[C1]`-`[C20]`, misconception entries, and machine-readable sources. Source IDs `[S1]`-`[S38]` below match the `sources` array in `claims.json`.

## 0. How this brief was verified

- Every source URL in Section 10 was fetched live on 2026-12-21 over HTTPS (`curl -sL`, browser User-Agent) and returned HTTP 200. Quotes were copied from the retrieved page text (typographic quotes/dashes normalized to ASCII in `claims.json`; wording is unchanged).
- NASA's former K-12 `www.grc.nasa.gov/www/k-12/airplane/...` pages now redirect to the reorganized **Beginner's Guide to Aeronautics** at `www1.grc.nasa.gov/beginners-guide-to-aeronautics/...`. The live URLs below are the ones actually fetched.
- **Limits of verification (read before quoting):**
  - The Babinsky (2003) PDF we could fetch live is a 1-page scan (p. 497 only). The abstract and introduction were read directly. The widely cited p. 498 sentence about the paper-strip demo and the "flip the paper's curvature and it bends down" test come from secondary summaries seen in search results and were **not** read directly in the primary paper.
  - Britannica's "Coandă effect" page carries an AI-generated "Quick Summary" built from Britannica articles, plus a genuine excerpt from Britannica's "fluidics" article. Both were retrieved; the excerpt is the safer citation.
  - Smithsonian's "Alternative Theories of Lift" frames pressure as cause and downwash as effect, which is in mild tension with NASA's "both are correct" framing. See Section 9 for the resolution we recommend.
- Claims are marked `verified` when supported by at least one primary institutional source (NASA, Smithsonian) or equivalent (Britannica; peer-reviewed physics-education article).

---

## 1. The 30-second kid-level answer (script-ready)

> "How does a giant airplane stay up in the sky? It's all about pushing air!
> The wings are shaped and tilted so they push a stream of air **down**. And here's a secret rule of the universe: for every push, there's an equal push back. So when the wing pushes air down, the air pushes the wing **up**! That upward push is called **lift**.
> There's another way to see the very same thing: air zips faster over the curved top of the wing than underneath, and faster air pushes less. So the wing gets pushed up from below!
> But wings only make lift when air is moving past them. That's the job of the engines. A propeller pushes air backward; a jet engine whooshes hot gas out the back. Either way, the airplane gets pushed **forward**. That's **thrust**.
> Meanwhile, the air pushes back against the plane and tries to slow it down. That's **drag**. So airplanes are smooth and streamlined to slip through the air.
> When lift matches weight and thrust matches drag, the airplane flies nice and steady. When one force is bigger, the plane speeds up, slows down, climbs, or dives. And that's how airplanes fly!"

Everything in that narration is supported in Sections 2-5. Do not add the "equal transit time" claim, "suction", or "jet engines push against the air behind them" (Section 6).

---

## 2. Pillar A - The four forces

### 2.1 The science (adult level)

| Force | Direction | What causes it | Key facts |
|---|---|---|---|
| **Lift** | Up, perpendicular to the flight path | Moving air turned by the wings (and, a little, other parts) | Most lift on an airliner comes from the wings. No air, no lift; no motion through the air, no lift. `[C1][C3]` `[S1][S3][S4][S25]` |
| **Weight** | Down, toward the center of the Earth | Gravity acting on the airplane's mass (structure + fuel + payload) | Weight changes during flight as fuel burns. `[C2]` `[S1][S25]` |
| **Thrust** | Forward, along the direction of motion | Propeller or jet engine pushing air/gas backward | Thrust overcomes drag. Engines do **not** lift the plane. `[C4]` `[S1][S15][S25]` |
| **Drag** | Backward, opposite the direction of motion | Air resistance: skin friction + pressure (form) differences, plus induced drag from making lift | Drag acts on every part of the plane, even the engines. `[C5]` `[S13][S25]` |

**Balance and imbalance.**
- If the forces are balanced (lift = weight, thrust = drag), there is no net force and the airplane cruises at constant speed and altitude. `[C6]` `[S1][S2][S25]`
- If the forces are unbalanced, the aircraft accelerates in the direction of the larger force. `[C6]` `[S1][S2]`
- For small angles, NASA writes the vertical balance as `L - W = m * a_v` and the horizontal balance as `F - D = m * a_h`: lift greater than weight accelerates the plane upward; thrust greater than drag accelerates it forward. `[C7]` `[S3]`

**Expert note (do not put in the 4-8 script):** In a real sustained climb the four forces are not neatly horizontal/vertical: lift is perpendicular to the flight path, weight stays vertical, and excess thrust contributes a vertical component. NASA notes that "for more moderate angles, high excess thrust can provide an important contribution to the vertical acceleration." The kid model "lift > weight = climbs, thrust > drag = speeds up" is the accepted small-angle simplification; just never say "lift always equals weight during a climb." `[S3]`

### 2.2 Kid wording (ages 4-8)

- "Four forces are playing tug-of-war with the airplane: **lift** pushes it up, **weight** pulls it down, **thrust** pushes it forward, and **drag** holds it back." `[C1]`
- "Weight is gravity pulling the airplane down toward the ground. Bigger, heavier airplanes need more lift!" `[C2]`
- "Lift is the upward push that holds the airplane up. The wings make almost all of it." `[C3]`
- "Thrust is the forward push from the engines. Engines push the plane forward - they don't hold it up. The wings do that!" `[C4]`
- "Drag is air pushing back against the airplane and slowing it down." `[C5]`
- "When lift matches weight and thrust matches drag, the plane flies nice and steady. When one force is bigger, the plane speeds up, slows down, climbs, or dives." `[C6][C7]`

### 2.3 Visual / animation cues

- Four arrow characters of equal length = calm, level flight; stretch the lift or thrust arrow = the plane rises or speeds up; stretch weight or drag = it sinks or slows.
- A balance-scale or tug-of-war visual works well; so does a kite, which has the same forces with the string's pull (tension) standing in for thrust `[S24]`.

---

## 3. Pillar B - Lift

### 3.1 The flow-turning ("Newton") view `[C8]`

- Lift happens when a moving flow of air is **turned** by a solid object: the flow is turned one way and the lift is generated in the opposite direction, by Newton's third law. `[S4][S5]`
- For a wing, the air moving past is deflected **downward** "by the shape and the motion of the wing. The wing exerts a force, or action, on the air and in re-action the wing is pushed upward by the air." `[S19]`
- **Both** the upper and the lower surfaces turn the flow. NASA's "skipping stone" page adds that "when one considers the downwash produced by a lifting airfoil, the upper surface contributes more flow turning than the lower surface." `[S4][S8]`
- Any object that produces a net turning of the flow can make lift: a curved airfoil, an inclined flat plate, a spinning ball, a rotating cylinder. `[S5][S10]`

**Kid wording:** "The wing is shaped and tilted so it pushes a stream of air down. The air pushes back up - that's lift! (For every push, there's an equal push back.)" `[C8]`

### 3.2 The pressure ("Bernoulli") view `[C9]`

- Bernoulli's principle: an increase in the speed of a fluid happens together with a decrease in its pressure. `[S26]`
- A typical wing has a more curved upper surface. The air above speeds up more than the air below; faster air has lower pressure, so there is lower pressure above and higher pressure below, and "the higher air pressure below pushes the wing up - lift." `[S26][S27]`
- Pressure is a **push**, never a pull: lower pressure above simply means less push downward, while higher pressure below pushes up. See Section 6 (suction misconception). `[S27][S32][S8]`

**Kid wording:** "The top of the wing is curved. Air zips faster over the top, and fast-moving air pushes less. With less push from above and more push from below, the wing gets pushed up!" `[C9]`

### 3.3 Two views of the same thing `[C10]`

- NASA's "Bernoulli and Newton" page is explicit: the two "camps" are (1) lift from a pressure difference across the wing and (2) lift as the reaction force from deflecting a flow of gas. "So both 'Bernoulli' and 'Newton' are correct. Integrating the effects of either the pressure or the velocity determines the aerodynamic force on an object." `[S6]`
- Bernoulli's equation comes from conserving **energy**; Newton's laws express conserving **momentum**. Both are satisfied in real lift generation. `[S6]`
- Neither Newton nor Bernoulli ever tried to explain the aerodynamic lift of an object; the names are just labels for the two camps. `[S6]`
- NASA's flow-turning summary ties the views together: the net fluid force comes from pressure acting over the whole surface, the pressure varies because it is related to fluid momentum, and the velocity varies because the flow is deflected. `[S5]`

**Kid wording:** "Scientists have two ways to tell the story - 'the air pushes up because of pressure' and 'the air pushes up because the wing turned it down.' They are two ways of looking at the very same thing!" `[C10]`

### 3.4 What lift depends on `[C11]`

- The size and shape of the wing, the angle at which it meets the oncoming air, the speed through the air, and even the density of the air all affect how much lift a wing creates. `[S10][S28]`
- NASA: "The airfoil shape and wing size will both affect the amount of lift... The lift then depends on the velocity of the air and how the object is inclined to the flow." `[S10]`
- Flaps change a wing's curvature (and area) to increase lift at lower speeds for takeoff and landing; they also add drag. `[S23][S28]`
- Shape matters: a curved airfoil ("camber") turns the flow; NASA defines camber as a measure of the airfoil's curvature. `[S12][S10]`

**Kid wording:** "Wings make more lift when the plane goes faster, when the wing is bigger, and when the wing is tilted up a little. Flaps change the wing's shape to grab extra lift for takeoff and landing." `[C11]`

### 3.5 Angle of attack and stall `[C12][C13]`

- **Angle of attack** is the angle between the wing's chord line and the flight direction (or, in Smithsonian's words, "the angle at which oncoming airflow meets the airfoil"). `[S11][S35]`
- Tilting the wing up (increasing angle of attack) increases lift **to a point**. For small angles (roughly within +/- 10 degrees) lift rises almost linearly with angle. `[S11][S28]`
- If tilted too far, the boundary layer separates from the upper surface and the airflow becomes turbulent; lift drops abruptly. That condition is a **stall**; tilting back to a more level position restores smooth flow. `[S11][S28]`
- A stall is an airflow problem on the wing, not an engine failure. `[C13]`

**Kid wording:** "Angle of attack is how much the wing is tilted up into the air. Tilt it up a little, and it grabs more air and makes more lift. But if the wing tilts up way too far, the air gets messy and swirly on top and the wing loses its lift. That's called a stall! Leveling the wing out lets the smooth air come back." `[C12][C13]`

**Animation cue:** smooth streamlines hugging the wing -> add a few swirls -> streamlines detach -> lift arrow shrinks. Then tilt back -> streamlines reattach -> lift arrow returns.

---

## 4. Pillar C - Thrust and Drag

### 4.1 Propeller `[C14]`

- A propeller blade is shaped like an airfoil and is spun by the engine. The spinning blade creates a pressure difference that accelerates a large mass of air backward; the reaction to this motion pushes the aircraft forward. `[S17][S18]`
- NASA: "The propellers exert a force (action) on the mass of air and push the air to the rear of the aircraft. In re-action, the propellers are pushed forward by the air. Since the propellers are attached to the aircraft, the entire aircraft is pushed forward." `[S19]`
- A piston engine cannot make thrust on its own; it spins the propeller, and the propeller makes the thrust. `[S32]`

**Kid wording:** "A propeller is like a spinning fan. Its blades push air backward, and the air pushes the propeller - and the whole plane - forward!" `[C14]`

### 4.2 Jet engine `[C15]`

- A gas-turbine (jet) engine takes in surrounding air, burns fuel, and accelerates the hot jet exhaust out the back. "In any propulsion system, a working fluid is accelerated by the system and the reaction to this acceleration produces a force on the system." `[S16]`
- "The engine does work on the gas and accelerates the gas to the rear of the engine; the thrust is generated in the opposite direction from the accelerated gas." `[S15]`
- NASA's four-forces page: "The hot gas goes out the back, but the thrust pushes towards the front. Action <-> reaction is explained by Newton's Third Law of Motion." `[S1]`
- "For a gas turbine engine, the accelerated gas, or working fluid, is the jet exhaust. Most of the mass of the jet exhaust comes from the surrounding atmosphere." The engine needs surrounding air (for oxygen and as working fluid), so unlike a rocket it cannot run in space. `[S16]`
- Smithsonian: jets "produce thrust by increasing the pressure inside the engine... The exhaust gases produced by a propeller, jet or rocket, due to Newton's Third Law, are feeling a force opposite and equal to the thrust, and therefore are moved in the direction opposite to the thrust of the engine." `[S32]`

**Kid wording:** "A jet engine takes in air, mixes it with fuel, and whooshes hot gas out the back. The gas goes backward, and the jet - and the plane - gets pushed forward!" `[C15]`

**Precision note:** Do not say a jet "pushes against the air behind it." It throws its own exhaust gas backward; by Newton's third law the engine is pushed forward. The surrounding air is taken in and becomes most of the exhaust gas. `[S16][S15][S32][S36]`

### 4.3 Drag `[C5][C16]`

- "Drag is the aerodynamic force that opposes an aircraft's motion through the air. Drag is generated by every part of the airplane (even the engines!)." `[S13]`
- Drag acts opposite to the direction of motion; lift acts perpendicular to it. `[S13]`
- Sources of drag: skin friction between air and surface; form (pressure) drag from the aircraft's shape; induced drag from generating lift (wingtip vortices); plus wave drag near the speed of sound and ram drag from air taken into the engines. `[S13]`
- Shape has a huge effect. NASA wind-tunnel values: flat plate drag coefficient 1.28; streamlined symmetric airfoil 0.045 - "a flat plate gives the highest drag, and a streamlined symmetric airfoil gives the lowest drag, by a factor of almost 30!" `[S14]`

**Kid wording:** "Drag is air pushing back against the airplane and slowing it down. Smooth, pointy, curved shapes slip through the air easily. Flat, boxy shapes get held back by drag." `[C5][C16]`

### 4.4 Gliders and paper airplanes `[C19][C20]`

- "The job of the engine is just to overcome the drag of the airplane, not to lift the airplane... The wings are doing the lifting, not the engines. In fact, there are some aircraft, called gliders that have no engines at all, but fly just fine... Paper airplanes are the most obvious example." `[S1]`
- A paper airplane's flat wings create lift using their angle of attack. `[S35]`
- A flat plate inclined to the flow also turns the flow and makes lift. `[S10][S5]`

**Kid wording:** "A paper airplane or a glider has no engine at all - but it can still fly! Its wings catch the air as it glides, and it slowly floats down." `[C19]` "Wings don't have to be curved on top to fly! A flat wing tilted up just a little also pushes air down and gets lift - that's how paper airplanes fly." `[C20]`

---

## 5. Pillar D - Control surfaces (optional depth for 4-8) `[C17]`

| Surface | Where it is | What it does | Kid-level wording | Source |
|---|---|---|---|---|
| **Elevator** | Movable part of the horizontal stabilizer (small wing) on the tail | Tilts up/down, changing lift on the tail, which pitches the nose up or down | "The elevator on the tail tilts the nose up or down." | `[S31][S22][S30]` |
| **Rudder** | Movable part of the vertical stabilizer (tail fin) | Swivels side to side, pushing the tail left/right and yawing the nose left/right | "The rudder swings the tail left or right to point the nose." | `[S31][S21]` |
| **Ailerons** | Hinged sections on the outer rear edge of each wing; move in opposite directions | One wing gains lift, the other loses lift, so the plane rolls/banks; banking makes the flight path curve (the turn) | "The little wing-tippers (ailerons) tilt the wings to lean into a turn." | `[S31][S20]` |

**Precision note - the rudder does not steer the plane like a car:** NASA's rudder page says "The rudder is used to control the position of the nose of the aircraft. Interestingly, it is NOT used to turn the aircraft in flight. Aircraft turns are caused by banking the aircraft to one side using either ailerons or spoilers." `[S21]` The ailerons page repeats: "Airplanes turn because of banking created by the ailerons, not because of a rudder input." `[S20]` Smithsonian adds that a pilot "usually uses the rudder along with the ailerons to turn the airplane." `[S31]`

**Recommendation for 4-8:** Say the rudder "points the nose left or right" (yaw), and say the plane "leans into a turn with its ailerons." Avoid "the rudder turns the airplane left and right," which teaches a car-style steering model that pilots have to unlearn. The tail's overall job is stability: it keeps the airplane pointed into its flight path. `[S30][S21]`

---

## 6. Misconceptions to avoid (with why they are wrong)

Quick-reference for scriptwriters:

| # | Don't say | Say instead |
|---|---|---|
| M1 | "Air over the top has to go faster to meet the air below at the back of the wing." | "The curved top makes the air above speed up. The wing also turns air down, and the air pushes the wing up." |
| M2 | "Bernoulli's principle is how wings make lift" (or "Newton's third law is how wings make lift"). | "Scientists have two ways to look at the same thing: pressure pushing up, and the wing turning air down. Both are right." |
| M3 | "The top of the wing is like half a funnel/nozzle that squeezes the air." | "A wing is not a half-funnel; it works by turning the flow of air, and both its top and bottom surfaces matter." |
| M4 | "The air underneath pushes the wing up like a rock skipping on water." | "Both the top and the bottom of the wing turn the air; the top actually does more of the turning." |
| M5 | "The wing gets sucked up." | "Air always pushes. There is less push from above and more push from below, so the wing is pushed up." |
| M6 | "Only curved wings can push air down." | "A flat wing tilted up a little pushes air down too - that's how paper airplanes fly." |
| M7 | "A jet engine pushes against the air behind it." | "A jet engine throws hot gas out the back, and the gas pushes the engine - and the plane - forward." |
| M8 | "The engines hold the airplane up." | "The wings hold the airplane up. The engines push it forward to overcome drag." |
| M9 | "The rudder turns the airplane left and right." | "The rudder swings the tail to point the nose left or right; the ailerons tilt the wings so the plane leans into a turn." |
| M10 | "Blowing over paper proves Bernoulli: fast air on top sucks the paper up." | "The fast air hugs the curved paper and pushes less on top, so the air underneath pushes the paper up." |
| M11 | "A stall means the engine stops." | "A stall is when the wing is tilted up too far, the air gets swirly, and the wing loses its lift." |

### Detailed explanations

**M1 - "Equal transit time" / "longer path" theory.**
Myth: a wing's upper surface is longer, so air molecules going over the top must travel faster to "meet" the molecules going under at the trailing edge; faster air means lower pressure, hence lift.
Why wrong: NASA calls this "the most popular incorrect theory of lift." The error is the assumed velocity: "the velocity on the upper surface of a lifting wing is much higher than the velocity on the upper surface that produces an equal transit time," and particles over the top actually reach the trailing edge *before* particles going under. The theory also fails because symmetric airfoils lift, paper airplanes (flat plates, equal top and bottom) fly, and airplanes can fly upside down. `[S6][S7]`

**M2 - "Bernoulli alone explains lift" or "Newton alone explains lift."**
Why wrong: "So both 'Bernoulli' and 'Newton' are correct." Pressure integrated over the wing and the momentum/velocity change of the turned flow are two equivalent ways to compute the same force (energy conservation vs. momentum conservation). Building a script on only one camp invites the "which one is really right?" error. `[S6][S5]`

**M3 - Venturi / half-nozzle theory.**
Myth: the curved top of a wing acts like a nozzle that squeezes and speeds up the air.
Why wrong: "an airfoil is not a Venturi nozzle. There is no phantom surface to produce the other half of the nozzle," the velocity decreases as you move away from the wing instead of staying high as in a nozzle, and the theory cannot explain lift on a flat plate or the contribution of the lower surface. `[S9]`

**M4 - "Airplane needs air underneath to push up" / skipping-stone theory.**
Myth: lift is the reaction force of air molecules bouncing off the underside of the wing, like a flat stone skipping on water.
Why wrong: this "assumes that all of the flow turning (and therefore all the lift) is produced by the lower surface." Both surfaces turn the flow, and "the upper surface contributes more flow turning than the lower surface." The theory cannot explain negative lift at negative angle of attack, cannot explain why changing only the upper surface (e.g., spoilers) changes lift, and wrongly implies a vacuum-like absence of air action on top ("On the top of the airfoil, no vacuum exists"). `[S8][S4][S6]`

**M5 - "Suction."**
Myth: the low pressure on top of the wing "sucks" or "pulls" the wing up.
Why wrong: pressure is a push exerted by air colliding with a surface; "pressure and shear stress are the only two ways nature exerts an aerodynamic force on an object." Lower pressure on top means *less* downward push; higher pressure below pushes up. There is no vacuum on top and no pulling. `[S32][S27][S8]`

**M6 - "Wings only push air down if they are curved / only for flat plates."**
Myth (two opposite errors): either only a curved wing can turn air down, or flow-turning only applies to simple flat plates.
Why wrong: "An aerodynamic, curved airfoil will turn a flow. But so will a simple flat plate, if it is inclined to the flow." Lift can be produced by wings, rotating cylinders, spinning balls, and flat plates. A paper airplane's flat wings make lift using their angle of attack. `[S10][S5][S35]`

**M7 - "Jet engines push against the air behind them to move the plane."**
Myth: the exhaust pushes on the outside air, and the air pushes the plane forward.
Why wrong: thrust is the reaction to the engine accelerating its working fluid - the jet exhaust - backward. "In any propulsion system, a working fluid is accelerated by the system and the reaction to this acceleration produces a force on the system." `[S16]` "The engine does work on the gas and accelerates the gas to the rear of the engine; the thrust is generated in the opposite direction from the accelerated gas." `[S15]` A jet engine does take in surrounding air (most of the exhaust mass comes from it) and cannot run without surrounding air, `[S16]` but the forward push comes from momentum exchange with the exhaust, not from leaning on the air behind. The giveaway: rockets carry their own oxidizer and work in space, where there is no air to push against; as Smithsonian puts it, "Rockets don't push against the air to move forward." `[S36]`
Kid-safe correct version: "The jet throws hot gas backward, and the gas pushes the jet forward."

**M8 - "Engines hold the airplane up" / "a plane would fall without engines."**
Why wrong: "the job of the engine is just to overcome the drag of the airplane, not to lift the airplane... The wings are doing the lifting, not the engines." Gliders and paper airplanes have no engines and fly fine once moving. `[S1]`

**M9 - "The rudder turns the airplane left and right."**
Why wrong / imprecise: the rudder controls yaw (nose left/right alignment). In flight, turns are produced by banking with the ailerons; the rudder keeps the nose aligned with the curved flight path. See Section 5. `[S21][S20][S31]`

**M10 - "The paper strip rises because Bernoulli's equation says fast air on top has lower pressure than the slow air below."**
Why wrong / over-simplified: the air on top comes from your mouth and is not part of the same flow system as the still room air below, so Bernoulli's equation cannot be applied across the two sides of the paper. The curved paper rises because the fast jet attaches to and follows the curved surface (Coanda effect), entrains surrounding air, and is turned; the pressure above the curved sheet drops relative to the still air below. Babinsky's abstract notes the popular explanation "introduces misconceptions... and misleadingly invokes Bernoulli's equation," and his paper opens the paper-blowing demo in exactly this context. `[S38][S37]` See Section 7 for the honest kid explanation.

**M11 - "A stall means the engine stops."**
Why wrong: a stall is aerodynamic. When angle of attack is too high, the boundary layer separates from the upper surface and the flow becomes turbulent, so the wing abruptly loses lift. Lowering the angle restores smooth flow. `[S11][S28]`

---

## 7. "Try It" demonstrations (safe, low-cost, animation-friendly)

### Demo 1 - The paper strip lift (Short 1: LIFT) - with honest science

**What you need:** a strip of paper about 4 cm x 20 cm (roughly the size of a bookmark), held by one end just below the lower lip so it hangs down and curves gently.

**Steps:** hold the strip by the end furthest from your mouth; let it hang and curve slightly; blow gently across the top of the paper, away from you. Watch the free end rise toward level.

**What to say (kid wording):** "Watch! When I blow, the fast air hugs the curve of the paper. That makes the air push less on top, so the air underneath pushes the paper up!" `[C9][C10]`

**How it really works (adult note, be honest):**
- It is **not** a clean demonstration of Bernoulli's equation comparing two sides. The air you blow is a free jet from your mouth at about room pressure; the air below is separate, still room air. Bernoulli's equation relates speed and pressure along the *same* stream, not across two independent air masses. `[S38][S37]`
- The main effects are: (1) the fast jet **attaches to and follows the curved paper** (the Coanda effect - Britannica: the tendency of a fluid jet to follow a nearby curved surface, because the jet entrains surrounding fluid and creates a lower-pressure region between jet and surface); (2) the moving jet **entrains** (drags along) nearby air; (3) the flow is turned along the curve, which lowers the pressure above the paper relative to the still air below, so the higher-pressure air below pushes the paper up. `[S37][S38][S10][S5]`
- Practical consequence: a flat, straight strip barely lifts; the curved strip lifts strongly. Physics-education literature also reports that curving the strip the *other* way (concave up) makes it bend down when blown - a good "control test" for a parent/teacher. (We did not read that page of Babinsky directly; it is reported in secondary summaries of Babinsky 2003 and related physics-education work. Treat it as a teacher demo, not a script claim.) `[S38]`
- Script rule: do not say "the fast air has less pressure, so it sucks the paper up." Say "fast air hugging the curve pushes less on top, and the air underneath pushes the paper up." That is honest and still connects to the Bernoulli idea in Pillar B.

**Safety notes:**
- Blow away from other people; never blow into anyone's face, ears, or eyes.
- Hold the strip below your lip and keep fingers clear; do not run or walk with paper in your mouth (choking risk).
- Supervise ages 4-5; use paper, not plastic or cellophane; watch for paper cuts.
- If a straw is used instead of blowing, do not share straws and never point one at a face.

### Demo 2 - Paper airplane glide (Short 2: THRUST & DRAG / WINGS)

**What you need:** one sheet of paper (classic dart or simple folded glider), an open indoor space or a calm outdoor area away from roads.

**Steps:** fold a simple paper airplane; throw gently and smoothly forward; watch it glide, slow, and settle. Try a gentle throw vs. a firmer throw; try bending the back edge of one wing up slightly (aileron-style) or both back edges up slightly (elevator/flap-style) and see how the flight changes.

**How it works:**
- A paper airplane is a **glider**: no engine, so no thrust after launch. Its flat wings create lift using their angle of attack; it trades height and forward speed for distance while drag slows it. `[S1][S35][S10]`
- Bending the back edges changes the wing's shape/curvature just like flaps, ailerons, and elevators do on a real plane: flaps increase lift (and drag), ailerons move in opposite directions to roll the plane, the elevator tilts the nose up or down. `[S23][S20][S31]`
- Frame the flap test as an experiment ("What do you think will happen? Let's try!") because paper-plane outcomes depend on the fold, throw, and air; the reliable science is the direction of the control effect, not a guaranteed flight path.

**Safety notes:**
- Always throw away from people; never aim at faces, eyes, or heads.
- Use a blunt/soft nose (or tape the tip) for younger children; avoid sharp creases stiffened into a point.
- Only fly in a clear space: no roads, stairs, stoves, or crowded rooms; never near pets or babies.
- An adult retrieves planes from high or unsafe spots.

### Demo 3 (optional) - Balloon rocket on a string (great for the thrust Short)

**What you need:** a balloon, a drinking straw, about 3 m of smooth string, tape, two chairs (adult sets up).

**Steps:** thread the straw onto the string and tie the string between two chairs; tape the inflated balloon (mouth facing backward) to the straw; let go. The balloon shoots forward as air rushes out backward.

**How it works:** the balloon pushes air backward; by Newton's third law the air pushes the balloon forward - exactly the same action-reaction idea as a jet engine throwing exhaust gas backward. `[C15][S16][S19]`

**Safety notes:** an adult inflates the balloon, away from faces; balloons are a choking hazard for under-3s and latex allergy is a concern (use a paper bag or non-latex balloon if needed); keep the string away from necks and do not tie it around anything; do not shoot balloons at faces.

---

## 8. Vocabulary list for ages 4-8

| Word | Kid-friendly one-line definition |
|---|---|
| **Force** | A push or a pull. `[S25]` |
| **Lift** | The upward push from the wings that lifts an airplane into the air. `[S4][S25]` |
| **Weight (gravity)** | The pull of the Earth that pulls things down toward the ground. `[S1][S25]` |
| **Thrust** | The forward push from an engine that makes an airplane move forward. `[S15][S25]` |
| **Drag** | The push back from the air that slows things down as they move through it. `[S13][S25]` |
| **Wing** | The big flat parts on the sides of an airplane that make (almost all of) the lift. `[S4]` |
| **Airflow** | Air that is moving. A wing needs moving air past it to make lift. `[S4][S26]` |
| **Angle (angle of attack)** | How much a wing is tilted up against the moving air. `[S11][S28]` |
| **Engine** | A machine that makes power to turn a propeller or push hot gas out fast, making thrust. `[S15][S32]` |
| **Propeller** | A spinning set of blades, like a fan, that pushes air backward to push the airplane forward. `[S17][S19]` |
| **Jet engine** | An engine that takes in air, burns fuel, and whooshes hot gas out the back to push the airplane forward. `[S16]` |
| **Tail** | The back of the airplane; its small wing and fin help keep the plane steady and steer it. `[S30]` |
| **Elevator** | The small moving part on the tail's little wing; tilting it makes the nose go up or down. `[S31]` |
| **Rudder** | The small moving part on the tail's fin; it swings the tail to point the nose left or right. `[S31][S21]` |
| **Aileron** *(optional)* | Little moving flaps on the back edges of the wings that tilt the wings to lean into a turn. `[S31][S20]` |
| **Streamlined** *(optional)* | Smooth and curvy-shaped so air slides past easily and drag is small. `[S14][S34]` |
| **Stall** *(optional, for older kids)* | When a wing is tilted up too far, the air gets swirly and the wing suddenly loses its lift. `[S11][S28]` |
| **Glider** *(optional)* | A flying machine with no engine, like a paper airplane or a sailplane. `[S1]` |
| **Flap** *(optional)* | A part on the back of a wing that moves down to change the wing's shape and make extra lift for takeoff and landing. `[S23][S28]` |

---

## 9. Comprehension quiz (end of episode)

### Q1. Which part of the airplane makes the lift that holds it up?
- A) The engines
- B) The wings
- C) The wheels
**Answer: B - the wings.**
Why: "Most of the lift is generated by the wings." The engines make thrust to overcome drag; "the wings are doing the lifting, not the engines." `[C3][C4][S1][S4]`

### Q2. A wing makes lift by pushing a stream of air ___, and the air pushes the wing ___.
- A) up ... down
- B) down ... up
- C) forward ... backward
**Answer: B - down ... up.**
Why: the wing deflects air downward; by Newton's third law the air pushes back up on the wing. `[C8][S4][S19]`

### Q3. A pilot tilts the wings up way too far. What happens?
- A) The engine stops
- B) The plane gets lighter
- C) The air gets swirly on top of the wing and the wing suddenly loses lift - a stall
**Answer: C.**
Why: too high an angle of attack makes the airflow separate from the upper surface and become turbulent, so lift drops abruptly. It is not an engine problem. `[C13][S11][S28]`

### Bonus questions (useful for Shorts or a second pass)

- **B1.** "A jet engine pushes the airplane forward by throwing ___ backward." **Answer: hot gas (its exhaust).** It does not push against the air behind it. `[C15][S16][S15]`
- **B2.** "Which one is drag?" (show a smooth teardrop shape and a flat square) **Answer: the flat square has much more drag; smooth, streamlined shapes let air slip past easily.** `[C16][S14]`
- **B3.** "What does the rudder do?" **Answer: it swings the tail to point the nose left or right (yaw); the plane leans into a turn using its ailerons.** `[C17][S31][S21]`

---

## 10. Sources (all fetched live on 2026-12-21, HTTP 200)

### NASA Glenn Research Center - Beginner's Guide to Aeronautics

**S1. Four Forces on an Airplane** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/four-forces-on-an-airplane/
> "A force may be thought of as a push or pull in a specific direction... If the forces are balanced, the aircraft cruises at constant velocity. If the forces are unbalanced, the aircraft accelerates in the direction of the largest force." Also: "Note that the job of the engine is just to overcome the drag of the airplane, not to lift the airplane... there are some aircraft, called gliders that have no engines at all, but fly just fine." And: "The hot gas goes out the back, but the thrust pushes towards the front."

**S2. Airplane Cruise - Balanced Forces** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/airplane-cruise-balanced-forces/
> "In this situation the lift is equal to the weight, and the thrust is equal to the drag. The closest example of this condition is a cruising airliner." Also: "If the pilot changes the throttle setting, or increases the wing angle of attack, the forces become unbalanced. The aircraft will move in the direction of the greater force."

**S3. Forces in a Climb** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/forces-in-a-climb/
> "For an aircraft in cruise, the four forces are balanced, and the aircraft moves at a constant velocity and altitude." For small climb angles the equations reduce to "Vertical: L - W = m * a_v" and "Horizontal: F - D = m * a_h". Also: "For more moderate angles, high excess thrust can provide an important contribution to the vertical acceleration."

**S4. What is Lift?** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/what-is-lift/
> "Lift occurs when a moving flow of gas is turned by a solid object. The flow is turned in one direction, and the lift is generated in the opposite direction, according to Newton's Third Law of action and reaction... For an aircraft wing, both the upper and lower surfaces contribute to the flow turning." Also: "no fluid, no lift... no motion, no lift."

**S5. Lift from Flow Turning** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/foiltrn/
> "Lift can be generated by a wide variety of objects, including airplane wings, rotating cylinders, spinning balls, and flat plates." Also: "Lift is a force generated by turning a flow." And: "The net fluid force is generated by the pressure acting over the entire surface of a closed body. The pressure varies around a body in a moving fluid because it is related to the fluid momentum... The velocity varies around the body because of the flow deflection."

**S6. Bernoulli and Newton** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/bernoulli-and-newton/
> "So both 'Bernoulli' and 'Newton' are correct. Integrating the effects of either the pressure or the velocity determines the aerodynamic force on an object." Also: "The most popular incorrect theory of lift arises from a mis-application of Bernoulli's equation. The theory is known as the 'equal transit time' or 'longer path' theory... In reality, the velocity on the upper surface of a lifting wing is much higher than the velocity on the upper surface that produces an equal transit time." And: "Newton's laws of motion are statements concerning the conservation of momentum. Bernoulli's equation is derived by considering conservation of energy."

**S7. Equal Transit Theory Interactive** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/foilw1/
> "This is not always correct. The symmetric airfoil in our experiment generates plenty of lift and its upper surface is the same length as the lower surface. Think of a paper airplane. Its airfoil is a flat plate -> top and bottom exactly the same length and shape and yet they fly just fine." Also: "The lift predicted by the 'Equal Transit' theory is much less than the observed lift, because the velocity is too low... particles moving over the top arrive at the trailing edge before particles moving under the airfoil."

**S8. Skipping Stone Theory Interactive** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/foilw2/
> "It assumes that all of the flow turning (and therefore all the lift) is produced by the lower surface. But as we have seen in our experiment, the upper surface also turns the flow. In fact, when one considers the downwash produced by a lifting airfoil, the upper surface contributes more flow turning than the lower surface." Also: "On the top of the airfoil, no vacuum exists."

**S9. Venturi Theory** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/venturi-theory/
> "But an airfoil is not a Venturi nozzle. There is no phantom surface to produce the other half of the nozzle." Also: "This analysis cannot predict the lift generated by a flat plate."

**S10. Factors That Affect Lift** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/factors-that-affect-lift/
> "All that is necessary to create lift is to turn a flow of air. An aerodynamic, curved airfoil will turn a flow. But so will a simple flat plate, if it is inclined to the flow." Also: "The airfoil shape and wing size will both affect the amount of lift... The lift then depends on the velocity of the air and how the object is inclined to the flow."

**S11. Effects of Inclination on Lift Interactive** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/incline/
> "The angle between the chord line of the airfoil and the flight direction is called the angle of attack. Angle of attack has a large effect on the lift generated by a wing." Also: "For airfoils, the lift varies almost linearly for small angles of attack (within +/- 10 degrees)." And: "The separation of the boundary layer explains why aircraft wings will abruptly lose lift at high inclination to the flow. This condition was called a stall when it was first encountered by the Wright brothers, and that term still remains to this day."

**S12. Wing Geometry** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/wing-geometry/
> "The maximum distance between the two lines is called the camber, which is a measure of the curvature of the airfoil (high camber means high curvature)."

**S13. What is Drag?** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/what-is-drag/
> "Drag is the aerodynamic force that opposes an aircraft's motion through the air. Drag is generated by every part of the airplane (even the engines!)." Also: "Drag acts in a direction that is opposite to the motion of the aircraft. Lift acts perpendicular to the motion." And: "one of the sources of drag is the skin friction between the molecules of the air and the solid surface of the aircraft"; form drag "depends on the shape of the aircraft"; induced drag "only occurs on finite, lifting wings."

**S14. Shape Effects on Drag** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/shape-effects-on-drag/
> "A flat plate has Cd = 1.28, a wedge-shaped prism with the wedge facing downstream has Cd = 1.14, a sphere has a Cd that varies from .07 to .5, a bullet Cd = .295, and a typical airfoil Cd = .045." Also: "A quick comparison shows that a flat plate gives the highest drag, and a streamlined symmetric airfoil gives the lowest drag, by a factor of almost 30! Shape has a very large effect on the amount of drag produced."

**S15. What is Thrust?** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/what-is-thrust/
> "Thrust is the force which moves an aircraft through the air. Thrust is used to overcome the drag of an airplane... Thrust is generated by the engines of the aircraft through some kind of propulsion system." Also: "The engine does work on the gas and accelerates the gas to the rear of the engine; the thrust is generated in the opposite direction from the accelerated gas."

**S16. Gas Turbine Propulsion** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/turbine-engines/
> "Different propulsion systems develop thrust in different ways, but all thrust is generated through some application of Newton's third law of motion... In any propulsion system, a working fluid is accelerated by the system and the reaction to this acceleration produces a force on the system." Also: "For a gas turbine engine, the accelerated gas, or working fluid, is the jet exhaust. Most of the mass of the jet exhaust comes from the surrounding atmosphere." And: "A turbine engine does not work in outer space because there is no surrounding air."

**S17. Propellers** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/propellers/
> "The propeller blade is shaped like an airfoil and there is a pressure difference created across the blade because of the motion of the spinning blade. The pressure difference causes large amounts of air to be accelerated through the plane of the propeller and the reaction of the vehicle to this motion generates a force called thrust."

**S18. Propeller Thrust** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/propeller-thrust/
> "the propeller is like a rotating wing." Also: "The engine, shown in white, turns the propeller and does work on the airflow." And: "the velocity is greater than free stream because the propeller does work on the airflow."

**S19. Newton's Third Law - Action & Reaction** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-third-law-action-reaction/
> "His third law states that for every action (force) in nature there is an equal and opposite reaction." Also: "the air moving past the wing is deflected downward by the shape and the motion of the wing. The wing exerts a force, or action, on the air and in re-action the wing is pushed upward by the air." And: "The propellers exert a force (action) on the mass of air and push the air to the rear of the aircraft. In re-action, the propellers are pushed forward by the air."

**S20. Ailerons** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ailerons/
> "Ailerons are small hinged sections on the outboard portion of a wing. Ailerons usually work in opposition: as the right aileron is deflected upward, the left is deflected downward, and vice versa." Also: "The ailerons are used to bank the aircraft; to cause one wing tip to move up and the other wing tip to move down." And: "Airplanes turn because of banking created by the ailerons, not because of a rudder input."

**S21. Rudder Interactive** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rudder-interactive/
> "The rudder is used to control the position of the nose of the aircraft. Interestingly, it is NOT used to turn the aircraft in flight. Aircraft turns are caused by banking the aircraft to one side using either ailerons or spoilers."

**S22. Aircraft Elevator Interactive** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/aircraft-elevator-interactive/
> "Modern aircraft typically have the elevator at the rear, attached to the horizontal stabilizer." Also (Wright Flyer context): "Pulling the leading edge upward will cause the entire aircraft to pitch nose up. The pilot can use this ability to make the airplane rise or dive."

**S23. Flaps and Slats Interactive** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/flaps-and-slats/
> "The amount of lift generated by a wing depends on the shape of the airfoil, the wing area, and the aircraft velocity." Also: "Pivoting the leading edge of the slat and the trailing edge of the flap downward increases the effective camber of the airfoil, which increases the lift. In addition, the large aft-projected area of the flap increases the drag of the aircraft. This helps the airplane slow down for landing."

**S24. Four Forces on a Kite** - NASA Glenn Research Center.
https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/four-forces-on-a-kite/
> "The forces on your kite are exactly the same as the forces on the Wright brothers' kite." (Same four forces; the kite's control-line tension takes the place of thrust.)

### Smithsonian National Air and Space Museum - How Things Fly

**S25. The Four Forces** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/forces-flight/four-forces
> "Weight is the force of gravity. It acts in a downward direction - toward the center of the Earth. Lift is the force that acts at a right angle to the direction of motion through the air. Lift is created by differences in air pressure. Thrust is the force that propels a flying machine in the direction of motion. Engines produce thrust. Drag is the force that acts opposite to the direction of motion. Drag is caused by friction and differences in air pressure." Also: "When an airplane is flying straight and level at a constant speed, the lift it produces balances its weight, and the thrust it produces balances its drag. However, this balance of forces changes as the airplane rises and descends, as it speeds up and slows down, and as it turns." And: "A force is basically a push or a pull that causes an object to undergo a change in speed, a change in direction, or a change in shape."

**S26. Air in Motion** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/aerodynamics/air-motion
> "The Bernoulli principle states that an increase in the speed of a fluid occurs simultaneously with a decrease in the pressure exerted by the fluid." Also: "A wing is shaped and tilted so the air moving over it moves faster than the air moving under it. As air speeds up, its pressure goes down. So the faster-moving air above exerts less pressure on the wing than the slower-moving air below. The result is an upward push on the wing - lift!"

**S27. Subsonic Wings** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/aerodynamics/subsonic-wings
> "The curved upper surface constricts the flow of air more than the flatter lower surface, causing the air above the wing to speed up more than the air below. The faster the air speeds up, the lower its pressure becomes. So the faster moving air above has less pressure than the slower moving air below... The higher air pressure below pushes the wing up - lift." Also: "They use the angle of attack of their flat wings to create lift. The angle of attack is the angle at which oncoming airflow meets the airfoil."

**S28. Factors Affecting Lift** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/aerodynamics/factors-affecting-lift
> "The size and shape of the wing, the angle at which it meets the oncoming air, the speed at which it moves through the air, even the density of the air, all affect the amount of lift a wing creates." Also: "Tilting the wing upward (or increasing the angle of attack) increases lift - to a point - but decreases airspeed. If you tilt it too much, the airflow pulls away from the upper surface, and the smooth flow turns turbulent. The wing suddenly loses lift, a condition known as a stall. You can reestablish a smooth airflow by tilting the wing back to a more level position." And: "Flaps change a wing's curvature, increasing lift... Flaps also increase drag."

**S29. Alternative Theories of Lift** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/aerodynamics/alternative-theories-lift
> "The explanation of lift favored by this website states that lift is created by an imbalance of pressure against a wing - lower pressure on the top surface and higher pressure on the bottom surface." Also: "According to this explanation, the slight downward deflection of the air leaving the trailing edge of a wing is what produces lift. Since for every action there is an equal and opposite reaction, the downward push on the air must result in an upward push on the wing. But this 'downwash' results from air pressure differences on the wing - it is an effect of lift, not the cause of it. The wing cannot 'feel' the airstream behind it being deflected downward; but it does feel the pressure of air molecules colliding against its surface."

**S30. Control Surfaces** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/flight-dynamics/control-surfaces
> "Moveable surfaces on an airplane's wings and tail allow a pilot to maneuver an airplane and control its attitude or orientation. These control surfaces work on the same principle as lift on a wing." Also: "The main purpose of the tail is to provide stability."

**S31. Roll, Pitch, and Yaw** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/flight-dynamics/roll-pitch-and-yaw
> "On the outer rear edge of each wing, the two ailerons move in opposite directions, up and down, decreasing lift on one wing while increasing it on the other. This causes the airplane to roll to the left or right. To turn the airplane, the pilot uses the ailerons to tilt the wings in the desired direction." Also: "On the horizontal tail surface, the elevator tilts up or down, decreasing or increasing lift on the tail. This tilts the nose of the airplane up and down." And: "On the vertical tail fin, the rudder swivels from side to side, pushing the tail in a left or right direction. A pilot usually uses the rudder along with the ailerons to turn the airplane."

**S32. Engines** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/propulsion/engines
> "A piston engine cannot produce thrust on its own. It provides power to a spinning propeller, which produces thrust by creating a pressure difference between the front and back of the propeller, resulting in a forward force. Jets or rocket engines produce thrust by increasing the pressure inside the engine." Also: "The exhaust gases produced by a propeller, jet or rocket, due to Newton's Third Law, are feeling a force opposite and equal to the thrust, and therefore are moved in the direction opposite to the thrust of the engine." And: "Pressure and shear stress are the only two ways nature exerts an aerodynamic force on an object."

**S33. Ask an Explainer: How do birds fly?** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/ask-an-explainer/how-do-birds-fly
> "Birds use the same four forces of flight as airplanes to fly. When birds are not flapping their wings, you could compare them to airplanes: their wings are shaped like an airfoil. This shape creates lower air pressure on the top of the wing, pushing them up, just like how lift works on a plane. In order to create thrust, birds flap their wings. As they push on the air, the air pushes them forward and up, generating both lift and thrust."

**S34. Ask an Explainer: How are planes simalar to birds?** [sic] - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/ask-an-explainer/how-are-planes-simalar-birds
> "Airplanes have wings, just like birds. They also have a light skeleton (or framework) to decrease their weight, and they have a streamlined shape to decrease drag. The big difference is that airplanes do not flap their wings. Airplane wings are designed to create lift by changing the pressure, rather than by flapping them up and down."

**S35. Ask an Explainer: Paper airplanes don't have the "classic" airfoil shape, so how do they fly?** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/ask-an-explainer/paper-airplanes-dont-have-classic-airfoil-shape-so-how-do-they-fly
> "They use the angle of attack of their flat wings to create lift. The angle of attack is the angle at which oncoming airflow meets the airfoil. Lift is generated from the same low pressure (Bernoulli effect) as with a curved wing although not nearly as much." (Site text truncates after "although".)

**S36. Ask an Explainer: If there is no drag in space, how is possible to use the same method for thrust in atmosphere and in space?** - Smithsonian National Air and Space Museum.
https://howthingsfly.si.edu/ask-an-explainer/if-there-no-drag-space-how-possible-use-same-method-thrust-atmosphere-and-space-atm
> "Rockets don't push against the air to move forward; instead, they use combustion... Propellers would not work in space, since there is no air to create lift; and jet engines would not either, because they take in air to create combustion, instead of carrying it along like rockets do in space."

### Encyclopaedia Britannica

**S37. Coanda effect** - Encyclopaedia Britannica.
https://www.britannica.com/science/Coanda-effect
> Quick Summary (Britannica states it is "created from Britannica articles using AI"): "The Coanda effect is the tendency of a fluid jet to follow a nearby curved surface. This occurs because the jet entrains surrounding fluid, creating a lower-pressure region between the jet and the surface, which pulls the jet towards it."
> Article excerpt (from Britannica's "fluidics" article, safer primary wording): "He observed that as a free jet emerges from a jet nozzle the stream will tend to follow a nearby curved or inclined surface. It also 'attaches' itself to and flows along this surface if the curvature..."

### Physics education (peer-reviewed)

**S38. Babinsky, H. (2003). "How do wings work?"** - Physics Education 38(6), 497. DOI: 10.1088/0031-9120/38/6/001. Live copy read: https://www.euroga.org/system/1/user_files/files/000/052/096/52096/8a394bf1b/original/howwingswork.pdf (single-page scan, p. 497 only).
> Abstract: "The popular explanation of lift is common, quick, sounds logical and gives the correct answer, yet also introduces misconceptions, uses a nonsensical physical argument and misleadingly invokes Bernoulli's equation." Also p. 497: "Unfortunately the most widely used explanation of lift is wrong in a number of key points." And: "Bernoulli's equation is often demonstrated by blowing over a piece of paper held between both hands as demonstrated in figure 2. As air is blown along the upper surface of the sheet of paper it rises..." (sentence continues on p. 498, not read directly).

---

## 11. Shorts treatment notes (from the verified claims)

### Short 1 - LIFT (30-60 s vertical)
1. Hook (0-3 s): "What holds a giant airplane up in the sky? It's not the engines!"
2. Wing turns air down: the wing is shaped and tilted to push a stream of air down. `[C8]`
3. Push-back rule: for every push there is an equal push back, so the air pushes the wing up. `[C8][S19]`
4. Same thing, other view: air zips faster over the curved top and pushes less; more push from below. `[C9][C10]`
5. Too much tilt: air gets swirly, lift drops - stall. `[C13]`
6. Try It: paper strip (Section 7, Demo 1) with honest wording and safety line.
7. Quiz flash: "Wing pushes air which way? Down! Air pushes wing which way? Up!"

### Short 2 - THRUST & DRAG / WINGS (30-60 s vertical)
1. Hook (0-3 s): "Airplane engines don't hold the plane up?!"
2. Propeller: spinning blades push air backward; the plane gets pushed forward. `[C14]`
3. Jet engine: takes in air, burns fuel, throws hot gas backward; the jet gets pushed forward. Not "pushing against the air behind it." `[C15]`
4. Drag: air pushes back; streamlined shapes slip through. `[C16]`
5. Balance: thrust = drag and lift = weight means steady flight; bigger thrust = faster. `[C6][C7]`
6. Try It: paper airplane glide + bend a back edge; safety line.
7. Quiz flash: "Jet throws gas which way? Backward! Jet goes which way? Forward!"

---

## 12. Source tensions, simplifications, and open questions

1. **Cause vs. description of lift (NASA vs. Smithsonian).** NASA's "Bernoulli and Newton" says both the pressure view and the flow-turning view are correct and equivalent. Smithsonian's "Alternative Theories of Lift" prefers the pressure explanation and calls downwash "an effect of lift, not the cause of it," because the wing feels surface pressure, not distant air. `[S6][S29]` **Resolution for script:** present them as "two ways of looking at the same air-wing interaction" (as NASA says) and do not claim either one is the exclusive "real" cause. Avoid the phrase "the wing pushes air down, so that's what really makes lift" and avoid "pressure is the only real cause."
2. **Thrust mechanism (NASA vs. Smithsonian "Engines").** Smithsonian says Newton's third law "explains the effect of thrust, not the cause of thrust," locating the cause in pressure differences inside the engine; NASA says thrust is the reaction to accelerating gas. `[S32][S15][S16]` Both agree the exhaust goes backward and the engine is pushed forward. Kid wording: "the engine throws gas backward, and the gas pushes the engine forward."
3. **Rudder.** The common "rudder turns the plane left/right" phrasing is a half-truth; turns come from banking with ailerons, the rudder aligns the nose (Section 5). `[S21][S20][S31]`
4. **Climb.** "Lift > weight = climbs" is a small-angle simplification; in a sustained climb excess thrust also contributes vertical force (Section 2.1). `[S3]`
5. **Paper strip demo.** The honest mechanism is Coanda attachment + entrainment + flow turning, not a simple two-sided Bernoulli comparison. The exact flipped-curvature test was not directly verified in the primary paper (only p. 497 was read). `[S37][S38]`
6. **Stall definition.** NASA and Smithsonian describe stall as high-angle-of-attack flow separation on the upper surface; neither source verified here makes the stronger claim that "a stall can happen at any speed in any attitude" (that is standard FAA pilot-training material but was not fetched for this brief). Keep to "tilted up too far -> air separates/swirls -> lift drops." `[S11][S28]`
7. **Not verified / not needed:** no NOAA or university-outreach page was used; NASA, Smithsonian, Britannica, and Babinsky cover every pillar. Britannica's "stall" and "airplane" pages were probed (stall 200, airplane 200) but not relied on because the stall page's summary is AI-generated and thin; they are omitted from the source list.
