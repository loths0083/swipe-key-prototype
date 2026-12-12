# Description

Designed specifically for opening with **Safari** on **iPhone 14 Pro Max** in **iOS 27**, but it should still be runnable on all kinds of smartphones with ease.

## Project Structure

```
swipe-key-prototype
|   .gitignore
|   index.html
|   README.md
|
+---cs
|   style.css
|
\---js
    firebase.js
    script.js
```        

# Instructions

## Firebase setup

Follow this [Firebase documentation](https://firebase.google.com/docs/web/setup#create-project) to use Firebase in the web app.

1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click "Create a new Firebase project", and follow the instructions.
3. Once a project is created, go to "Settings > General" on the left navigation pane of the project.
4. Go to "Add app > Web", and follow the instructions to add a web app to the project.
5. In the "Your apps" frame, check your freshly added web app. The initialization code contains the declaration of `const firebaseConfig` which looks like the sample given in `js/firebase.js`. Copy the content of the braces `{}` and paste it to replace that in `js/firebase.js`.

## Host Locally and Run on Phone

**Note:** The following instructions work only if the network your computer uses also has a wireless network for your phone. Alternatively, you may host it publiclly (e.g. GitHub, remove `js/firebase.js` from `.gitignore`), but it is not recommended as the default setup of the web app leaks your API key. For best security, modify the project so that the API information is hidden in server side script with authentication measures.

To allow access of the web app with a phone, you have to first host the web app on the computer binding to `0.0.0.0`. If you do not have a familiar way to do so, it is recommended to use **Node.js**.

1. If you do not have Node.js installed, download the installer [here](https://nodejs.org/en/download) and run it. Chocolatey is optional.

2. Open a new terminal, move to the directory of the web app, and run the command below to host the web app (it will prompt you to install `http-server` automatically if it is not installed yet):

```powershell
npx http-server -c-1
```

3. Access the **first** URL printed on the terminal with a smartphone (preferrably an iPhone with iOS 27+) on any mobile browser (Safari if iPhone is used).

# Data

The data can be accessed in the Firebase project.

1. Go to the main page of your Firebase project.
2. Go to "Firestore" on the left navigation pane of the project.
3. You should see a panel where a catalogue has two items (collections): `participant` and `trial`.

## Collection `trial`

```csv
participant_id, technique, condition_1, condition_2, trial_no, block_no,
task_description, user_response, trial_start_time, trial_end_time,
trial_duration_ms, accuracy, action_chain, trial_type
```

- `participant_id`: participant ID in system time integer.
- `technique`: 3 values
    - `menu`: iOS's naive pop-up menu to perform the tasks
    - `swipe22`: SwipeKey of swiping threshold `22px`
    - `swipe37.8`: SwipeKey of swiping threshold `37.8px`
- `condition_1`: either `menu` or `swipe`
- `condition_2`: either empty, `22` or `37.8`
- `trial_no`: trial number (1-3)
- `block_no`: block number (1-2)
- `task_description`: task description shown to participants (in Chinese)
- `user_response`: the text user formed in the answer field
- `trial_[start/end]_time`: start/end time of the trial
- `trial_duration_ms`: the time taken for completing the trial (in ms)
- `accuracy`: accuracy, measured by `expected actions / total actions`.
- `action_chain`: an array of actions with the following fields:
    - `action_type`: copy/paste/select all
    - `time_taken_ms`: time taken from the previous action to the current (in ms)
    - `timestamp`: the moment the action is performed
- `trial_type`: practice or actual test trial

## Collection `participant`

```csv
participant_id, gender, age_group, handedness, first_mobile, exp, addon, addon_name, text_time, start_time, sus_q[1-10], sus_score, qa[1-2], end_time
```

### Pre-questionnaire
The pre-questionnaire collects participant's `gender` (optional), `age_group` (optional), `handedness` while using mobile phone, the age interval obtaining the `first_mobile` phone, the experience of using smartphone in year (`exp`), the experience of using third-party keyboard `addon`, the name of the keyboard addon (`addon_name_`, if exists), and the time of typing text in smartphone each day (`text_time`, in hour). When it is submitted, the `start_time` of the whole experiment is also logged.

### Post-questionnaire

The post-questionnaire asks the participant to fill in a standard SUS survey, and answer two questions:

1. If you have successfully used SwipeKey in its intended way in the first practice trial of any task, what signifies its use to you?
2. If you have failed to use SwipeKey in its intended way in the first practice trial of any task, what design falls out of your initial expectation?

The answer of each SUS question is logged (`sus_q[1-10]`). SUS score is calculated (`sus_score`), and the answers of the two questions above (`qa[1-2]`) and the `end_time` of the experiment are logged.

# Implemented

- SwipeKey
- Experiment enviroment
- Auto data-logging with SwipeKey