import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
import fs from "fs";
import { firebaseConfig } from "./firebase.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Helper function to trigger a browser file download
function downloadFile(content, fileName) {
  fs.writeFileSync(fileName, content, "utf8");
}

async function processAndDownloadData() {
  try {
    // 1. Fetch all participant documents
    const participantSnap = await getDocs(collection(db, "participant"));
    const participants = [];
    const participantIds = new Set();

    participantSnap.forEach((doc) => {
      const data = doc.data();
      participants.push({ id: Number(doc.id), ...data });
      participantIds.add(Number(doc.id)); 
    });

    // Convert and trigger CSV download
    if (participants.length > 0) {
      const keys = Object.keys(participants[0]);
      const csvContent = [
        keys.join(","), // Header row
        ...participants.map(p => keys.map(k => `"${p[k] ?? ''}"`).join(","))
      ].join("\n");

      downloadFile(csvContent, "data/participants.csv", "text/csv;charset=utf-8;");
    }

    // 2. Fetch all trial documents
    const trialSnap = await getDocs(collection(db, "trial"));
    const filteredTrials = [];

    trialSnap.forEach((doc) => {
      const data = doc.data();
      if (participantIds.has(data.participant_id)) {
        filteredTrials.push(data);
      }
    });

    // Convert and trigger JSON download
    if (filteredTrials.length > 0) {
      const jsonContent = JSON.stringify(filteredTrials, null, 2);
      downloadFile(jsonContent, "data/trials.json", "application/json;charset=utf-8;");
    }

  } catch (error) {
    console.error("Error generating files:", error);
  }
}

processAndDownloadData();