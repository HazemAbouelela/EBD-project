# PB-go — Run Training & Race Log

**Course:** Electronic Business Development (BINF 503) · Winter 2026
**Instructor:** Dr. Nourhan Hamdi
**Teaching Assistants:** dr Ahmed el Nager

## 1. Team

| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Hazem Abouelela | 22002843 | T1 | HazemAbouelela |

## 2. The idea

PB-go is a full-stack running log and race planner built for runners training for road races and half marathons. Runners often keep workouts, target race times, and post-run notes scattered across notes and spreadsheets, making it hard to track progress consistently. PB-go gives runners one place to register, log training runs, update or delete workouts, and manage target race goals with live progress visible in the app.

## 3. Features

### 3.1 The full product

- User registration, login, and profile management
- Creating, editing, filtering, and deleting logged runs (distance, duration, pace, notes)
- Setting upcoming race targets with target distance, race date, goal time, and completion status
- Tracking running shoes and cumulative kilometers with retirement alerts
- Weekly and monthly training volume charts and pace trend analysis
- Sharing run recaps with a running club or training group
- Exporting workout history as CSV or PDF files
- Importing GPX/FIT workout files from smartwatches

### 3.2 The use cases we will build

| # | Use case | What the user does | What they see | What is stored |
|---|---|---|---|---|
| 1 | Registration and login | Registers with name, email and password; logs in with email and password | Their home page, with their name in the header | A User, with the password hashed |
| 2 | Log a training run | Fills out the run form with title, distance (km), duration (minutes), date, and notes, then submits | The new run added to their training log and updated summary figures | A Run document linked to the logged-in user |
| 3 | Edit a logged run | Opens an existing run, updates its distance, duration, date, or notes, and saves | The updated run details shown in the training log | The modified Run document in MongoDB |
| 4 | Delete a logged run | Clicks delete on a run entry and confirms removal | The run removed from the training log on the page | The Run document deleted from MongoDB |
| 5 | Create a race goal | Fills out the race goal form with race name, race date, target distance (km), and goal time, then submits | The new race goal listed under their target races | A RaceGoal document linked to the logged-in user |
| 6 | Update or delete a race goal | Toggles a race goal as completed/updated or deletes a race goal | The updated or removed race goal on the races view | The updated or deleted RaceGoal document in MongoDB |

## 4. Who owns what

| Member | Use case |
|---|---|
| Hazem Abouelela | 1. Registration and login |
| Hazem Abouelela | 2. Log a training run |
| Hazem Abouelela | 3. Edit a logged run |
| Hazem Abouelela | 4. Delete a logged run |
| Hazem Abouelela | 5. Create a race goal |
| Hazem Abouelela | 6. Update or delete a race goal |

## 5. Data model

### User

```js
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // stored hashed, never as plain text
});
```
### run
```js
const runSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    distanceKm: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
    runDate: { type: Date, required: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);
```
### Racegoal
```js
const raceGoalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    raceName: { type: String, required: true },
    raceDate: { type: Date, required: true },
    targetDistanceKm: { type: Number, required: true },
    goalTime: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);
```
## 6. Run it locally

> Leave this section as it is until Submission 2 (Thursday 10 December 2026,
> 23:59). Then fill it in: we follow these steps to run your project.

### Back end

```bash
cd backend
npm install
# create backend/.env from backend/.env.example (see the table below)
npm start
```

The API runs on http://localhost:3000.

| Variable in `.env` | What it is |
|---|---|
| `MONGODB_URI` | The connection string of your MongoDB Atlas database |
| `JWT_SECRET` | Any long random text, used to sign login tokens |
| [Any other variable] | [What it is] |

### Front end

```bash
cd frontend
npm install
npm run dev
```

The app runs on [the address `npm run dev` prints, e.g. http://localhost:5173].
