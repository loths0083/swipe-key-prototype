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
5. In the "Your apps" frame, check your freshly added web app. The initialization code contains the declaration of `const firebaseConfig` which looks like the sample given in `js.firebase.js`. Copy the content of the braces `{}` and paste it to replace that in `js/firebase.js`.

## Host Locally and Run on Phone

**Note:** The following instructions work only if the network your computer uses also has a wireless network for your phone. Alternatively, you may host it publiclly (e.g. GitHub, remove `js/firebase.js` from `.gitignore`), but it is not recommended as the default setup of the web app leaks your API key. For best security, modify the project so that the API information is hidden in server side script with authentication measures.

To allow access of the web app with a phone, you have to first host the web app on the computer binding to `0.0.0.0`. If you do not have a familiar way to do so, it is recommended to use **Node.js**.

1. If you do not have Node.js installed, download the installer [here](https://nodejs.org/en/download) and run it. Chocolatey is optional.

2. Open a new terminal, move to the directory of the web app, and run the command below to host the web app (it will prompt you to install `http-server` automatically if it is not installed yet):

```powershell
npx http-server -c-1
```

3. Access the **first** URL printed on the terminal with a smartphone (preferrably an iPhone with iOS 27+) on any mobile browser (Safari if iPhone is used).

## Data

The data can be accessed in the Firebase project.

1. Go to the main page of your Firebase project.
2. Go to "Firestore" on the left navigation pane of the project.
3. You should see a panel where a catalogue has two items (collections). The details of the data is described in `ENVIRONMENT_REPORT.MD`.

# Implemented

- SwipeKey
- Experiment enviroment
- Auto data-logging with SwipeKey