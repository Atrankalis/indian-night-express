# Check-in copy: The Indian Night Express

All text the check-in shows, in the voice of the Bombay Railway Dining Co.
`{title}`, `{firstName}`, `{lastName}`, `{coach}` and `{seat}` come from the reservation function.

---

## Hero

- Main button: **Check in for your journey**
- Secondary button (existing): **Enter the Station**

---

## Window header (all steps)

- Small label: **Booking Office · Platform 80B**
- Title: **Passenger Check-in**
- Step names: **Ticket** · **Particulars** · **Boarding**
- Close button (screen readers): **Close check-in**

---

## Step 1: Ticket

- Heading: **Present your ticket**
- Intro: The clerk will look you up in the Company ledger. Your ticket number is printed on your personal ticket.
- Field label: **Ticket number**
- Placeholder: `048000`
- Button: **Consult the ledger**
- While loading: *The clerk is consulting the ledger…*

Errors:

- Empty field: Kindly enter the number printed on your ticket.
- No match: The clerk finds no such ticket in the ledger. Check the number on your ticket and try again.
- Network or server error: The telegraph line is down. Please try again in a moment.

### Reservation found

- Greeting (large): **Good evening, {title} {firstName} {lastName}.**
- Line: Your reservation is confirmed. {coach}, seat {seat}.
- Button: **That's me**
- Secondary button: **Not me**
- After "Not me": The clerk begs your pardon. Kindly check the number on your ticket.

### Special greetings (replace the line under the greeting)

- 048271 Ida: The Company has been expecting you. Tonight's journey runs in your honour.
- 048272 André: Your conductor's uniform has been pressed and is waiting in the guard's van.

---

## Step 2: Particulars

- Heading: **Passenger particulars**
- Intro: The conductor requires a few particulars before your ticket can be stamped.

### Four-legged companion

- Checkbox: **I shall be travelling with a four-legged companion**
- Hint: Canine companions travel free. Stationmaster Fivel will conduct a formal inspection on the platform.

### Spice tolerance

- Label: **Spice tolerance**
- Options:
  - **Simla**: Mild, like the cool hills
  - **Delhi**: Medium, pleasantly warm
  - **Bombay**: Properly hot
  - **Fireman's Special**: Shovel in more coal
- Default: Delhi

### Allergies

- Label: **Kitchen car requisition**
- Hint: Allergies, or anything you do not eat. The kitchen takes this most seriously.
- Placeholder: `No shellfish. Coriander tolerated under protest.`

### Drinks

- Label: **Refreshment in the saloon car**
- Options:
  - **The full bar, please**
  - **Alcohol-free, please**

### Gramophone

- Label: **Request for the saloon gramophone** (optional)
- Placeholder: `One song for the dining car`

### Telegraph number

- Label: **Telegraph number** (optional)
- Hint: So the Company may wire you on the day of departure.
- Placeholder: `+47 ...`

### Message for the birthday passenger

- Label: **A word for the birthday passenger** (optional)
- Placeholder: `Happy birthday, Ida!`
- Hide this field when Ida (048271) checks in.

### Buttons

- Main: **Request clearance**
- While sending: *Stamping your ticket…*
- Back: **Back**
- Error: The telegraph line is down. Your particulars were NOT sent. Please try again.
- Error button: **Try again**

---

## Step 3: Boarding

### Stamp

- Top line: **OFFICIAL RAILWAY CONTROL**
- Main: **CLEARED FOR BOARDING**
- Bottom line: **18 DEC 2026 · PLATFORM 80B**

### Under the stamp

- Heading: **Your journey awaits, {title} {lastName}.**
- Summary:
  - Passenger: {firstName} {lastName}
  - Seat: {coach}, seat {seat}
  - Boarding: 17:30 sharp · Platform 80B
  - Terminal: Munkedamsveien
  - Dinner service: 19:15 precisely, delays permitting
- If a companion is ticked: Stationmaster Fivel has been informed of your companion.
- Fine print: Present your personal ticket at the platform. Tickets are non-transferable, except to dogs.
- Small print: Changed your mind? Check in again and the conductor will use your latest particulars.
- Button: **Return to the station**

### Special line for Ida (replaces the heading)

- **The train waits for you, Ms Kronholm Heiberg.**
