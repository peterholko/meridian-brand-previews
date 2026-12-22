# Meridian Lifestyle Group

Three interactive consumer front ends, a launcher and a presenter console. All identity, verification, policy, consent, commerce and migration behaviour is simulated in the browser. Use fictional data. There is no application server, customer database, live identity provider or external service.

## Open the preview

Use Node.js 22.12 or newer and npm. From the project root, run

```sh
npm install
npm run dev
```

Open [the launcher](http://localhost:5173/) and select a photo to open a brand in a separate tab. Use the same browser profile and the same origin in every tab. If Vite chooses another port, use the address it prints. All images, fonts and icons are local after installation.

| Page | Start here |
| --- | --- |
| [Ridgeline Outfitters](http://localhost:5173/ridgeline) | Save the Alder Shell Jacket using the heart beside its price. |
| [Summit Fuel](http://localhost:5173/summitfuel) | Claim a sample or take the fuel finder quiz. |
| [Wildbound Magazine](http://localhost:5173/wildbound) | Select **Read story** under the cover headline. |
| [Meridian Identity Console](http://localhost:5173/console) | Compare the shared identity, membership, consent and activity views. |

The launcher has a five-minute guide and a customer selector. **Reset demo** clears the current customer, activity, cart and policies in all connected tabs. **Shift + P** opens presenter tools or restores the hidden toolbar. If a form has focus, click outside the input first.

## Five-minute walkthrough

| Time | Action and talking point |
| --- | --- |
| 0:00 | Reset the demo. Save the Ridgeline jacket. Select **Fill sample data**, accept the terms, select Rewards and promotional emails, then create the account. The jacket is saved. |
| 0:45 | Show the new Meridian ID, the registration source and the Ridgeline connection in the console. Explain that the preview simulates the identity journey. |
| 1:15 | Claim the Summit Fuel sample. Accept its terms and continue as Alex. The preview reuses the customer’s name and email. |
| 2:00 | Choose Blood orange and fill the missing delivery information. The sample extends the profile without another account. |
| 2:30 | Leave promotional emails unchecked. Submit the claim and compare the two promotional email decisions in **Consent**. |
| 3:00 | Open the Wildbound cover story. Accept its terms, opt into the weekly newsletter and unlock the story. |
| 3:30 | Show three active connections in **Overview** and compare the three brand profiles. Open **Consent** for the decision history. |
| 4:15 | In **Journey settings**, enable Ridgeline step-up. Switch to the Ridgeline tab and enter the preview code **246810**. Other tabs keep their sessions. |
| 4:45 | Show how the same screen changes by brand. Explain that the next brand can supply a different logo, field set and permissions to the same form. |

## Front-end handoff

- React, TypeScript, Vite and Tailwind CSS. The three storefronts live under `src/ridgeline`, `src/summit-fuel` and `src/wildbound`.
- [Brand configuration](src/shared/brands.ts) defines identity styling, required fields, consent purposes, terms and privacy copy. [Journey](src/shared/Journey.tsx) renders the shared branded form. [The shell](src/main.tsx) resumes the requested action once the form finishes.
- [Demo state](src/shared/demo.ts) models one fictional customer at a time. Local storage and browser storage events keep tabs in sync. The UI never saves the password. Sign-in accepts a sample password and the demo code is fixed. All data, including the preview console, is accessible to the browser. This is a presentation mockup with no access control.
- For a future PingOne connection, replace the simulated sign-in and identity state with your approved integration. Keep the presenter controls and synthetic accounts out of the live journey. No tenant settings or credentials are bundled.
- [Console and presenter UI](src/presenter) read the same demo state. The migrated customer is a fictional fixture with an old identifier and dated decisions.
- [Brand logos](public/brands), [local photography](public/images) and [image prompts](docs/imagery.md) are included.

## Build and test

Run `npm run build` for a static bundle in `dist`. Run `npm run preview` to serve that bundle. On other static hosts serve the app at the domain root and route page requests to `index.html`.

For browser tests, run `npx playwright install chromium` once, then `npm test`.
