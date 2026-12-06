# Grove B4D / B5 Torque Calculator

Web app that calculates actuator sizing torque for **Grove B4D and B5 soft-seated trunnion ball valves** using Cooper Cameron **Engineering Standard 90002 Rev01**:

```text
T = C + PF × DP   (ft-lb)
```

Then apply the Figure 1 low-temperature multiplier (below 70 °F) and a power-sizing safety factor of **at least 1.33**.

## Run locally

```bash
npm install
npm run dev
```

Opens at `http://127.0.0.1:3851`.

## Use

1. Choose **NPS**, **ASME pressure class**, and **differential pressure DP**
2. Trim resolves automatically (B4D for 2–4″, B5 for 6″+)
3. Optionally set customer safety factor and operating temperature
4. Read **BTO**, **RUN**, and **ETC** (ft-lb / in-lb / N·m) plus MAST / Max DP checks

### Worked example (from ES-90002)

20″ Class 150, DP = 200 psi, −20 °F → expression 2,916 ft-lb × TM 1.37 = **3,995 ft-lb** before power SF. With document SF 1.33 → **5,313 ft-lb** BTO.

## Source

Coefficients and rules from **Cooper Cameron Valves Engineering Standard 90002 Rev01** (3/29/2006) — Grove Ball Valve Torque and Cv Data for B4D Trim W-SB4D-D0101 and B5 Trim W-SB5-D0101 with Standard Drivetrains. Confirm special trims and project factors with Cameron/SLB before release.
