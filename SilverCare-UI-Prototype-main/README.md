**SilverCare** is a high-fidelity mobile application interface designed for elderly care, developed as part of the **1305216 Mobile Application Development** coursework. This project demonstrates an **AI-Assisted Development** workflow where the developer acts as the Architect and the AI as the Laborer.

## 👤 Author
* **Name:** Supakit Thuwongsa
* **Student ID:** 6731503122

---

## 📱 Project Overview
The prototype provides a user-friendly interface for monitoring health, tracking medications, and managing medical appointments. It is built with **React Native (Expo)** and uses **Mock Data** to simulate real-world functionality.

### Key Features & Screens:
* **Login Screen**: Minimalist entry point with focus on ease of use.
* **Dashboard (Home)**: Summary of daily adherence, upcoming appointments, and tasks.
* **Medications Screen**: Detailed list of prescriptions with intake status tracking.
* **Appointments/Settings**: Calendar views and user profile management.

---

## 🤖 AI-Assisted Process (Architect vs. Laborer)
Following the "Human-in-the-Loop" philosophy, I guided AI tools (Copilot/Gemini) to generate modular components rather than entire screens to maintain code quality.

### 💡 Prompting Strategy
* **Atomic Component Focus**: Instead of asking for a full screen, I prompted for specific "Atoms" and "Molecules" such as `MedicationCard` and `TaskCard`.
* **Iterative Refinement**: Used "Chain of Thought" prompting to define props (name, dosage, time) and styles separately.
* **Mock Data Generation**: Prompted AI to create structured JSON arrays to simulate patient data without backend complexity.

### ✅ Human-in-the-Loop Refinements
I manually intervened to fix AI hallucinations and improve the UX for our specific target group (the elderly):
1. **Accessibility**: Adjusted color contrast to **Dark Blue (#0D47A1)** and increased font sizes for better readability.
2. **Standardization**: Fixed inconsistent spacing by standardizing all padding and margins to a **16px grid**.
3. **Refactoring**: Split AI-generated monolithic files into small, reusable components (<100 lines each) to ensure the project is architecturally sound.

---

## 🛠️ Tech Stack
* **Framework**: React Native (Expo)
* **Architecture**: Atomic Design (Components/Screens separation)
* **AI Tools**: GitHub Copilot / Google Gemini

---

## 🚀 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone [https://github.com/SupakitMark/SilverCare-UI-Prototype.git](https://github.com/SupakitMark/SilverCare-UI-Prototype.git)

```

2. **Install Dependencies**:
```bash
npm install --legacy-peer-deps

```


3. **Run the Application**:
```bash
npm run dev


```


*Scan the QR code with the **Expo Go** app on your mobile device, or press **'w'** to view it in a web browser.*

---
