# ❄️ FrostGuard — Frontend

### Smarter symptom tracking. Safer chemotherapy journeys.

FrostGuard is an AI-powered, voice-first symptom tracking platform designed to support patients undergoing chemotherapy. It helps patients monitor their symptoms, track treatment progress, and stay informed about potential health concerns between hospital visits.

The frontend provides an intuitive interface where patients can submit voice-based check-ins, monitor their health records, track chemotherapy cycles, and receive personalized safety guidance.

## ✨ Features

- **Voice-First Symptom Check-ins:** Patients can naturally describe how they're feeling. AI processes their reports into structured health information, capturing symptoms, temperature, pain, and energy levels.

- **AI-Powered Symptom Analysis:** Identifies reported symptoms and flags potential concerns, providing appropriate guidance when attention is needed.

- **Personalized Safety Monitoring:** Supports individual fever thresholds and clinic contact details, with Clear, Watch, and Alert status indicators.

- **Chemotherapy Cycle Tracking:** Allows patients to add and track their active chemotherapy treatment plans, including cycle information, dates, and prescribed drug plans.

- **Health Timeline:** Organizes symptom reports, vital information, chemotherapy cycles, and safety guidance into an accessible health record.

- **Weather-Aware Cold Advisories:** Provides weather-based guidance to help patients prepare for colder conditions that may worsen treatment-related side effects.

- **Caregiver Notifications:** Supports automatic email notifications to designated caregivers when critical symptoms are reported.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend framework |
| TypeScript | Type-safe development |
| FastAPI | Backend API |
| Python | Backend development |
| Gemini AI | AI-powered symptom processing |
| Supabase | Backend services and data management |
| Open-Meteo API | Weather information |

## 📁 Project Structure

```text
frostguard-frontend/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   ├── types/
│   ├── utils/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── README.md
