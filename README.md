# WeatherVista 🌤️

**A real-time weather dashboard built with React.js and OpenWeather API.**

WeatherVista is a responsive weather application that provides real-time weather information, city search functionality and a five-day forecast through a clean and intuitive interface.

## 🚀 Live Demo

**[View WeatherVista](https://weathervista-raeh.vercel.app/)**

## 📸 Application Preview

<img width="1907" height="951" alt="image" src="https://github.com/user-attachments/assets/9c5aa8c8-9ac8-4f95-b7ab-48e38f288152" />
<img width="1902" height="955" alt="image" src="https://github.com/user-attachments/assets/f0cbe81f-15db-4abb-ab63-7a898f42bfce" />


## ✨ Features

- **Real-Time Weather:** View current temperature, weather conditions and feels-like temperature.
- **City Search:** Search for cities worldwide with dynamic autocomplete suggestions.
- **Weather Details:** Get humidity, wind speed and perceived temperature.
- **Five-Day Forecast:** View upcoming weather conditions, temperature ranges and precipitation probability.
- **Location-Based Time:** Display weather update times according to the selected city's timezone.
- **Responsive Design:** Optimised for desktop and mobile devices.
- **Secure API Integration:** API requests are handled through serverless functions, keeping the API key out of frontend code.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript (ES6+) | Application logic |
| CSS3 | Styling and responsive design |
| OpenWeather API | Current weather and forecast data |
| OpenWeather Geocoding API | City search and coordinates |
| Vercel Serverless Functions | Backend API handling |
| Git & GitHub | Version control |
| Vercel | Application hosting and deployment |

## 📂 Project Structure

```text
weathervista/
│
├── api/
│   ├── geocode.js
│   └── weather.js
│
├── public/
│   └── index.html
│
├── src/
│   ├── App.js
│   ├── index.js
│   └── style.css
│
├── .gitignore
├── LICENSE
├── package.json
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js and npm
- OpenWeather API key
- Vercel account

### 1. Clone the repository

```bash
git clone https://github.com/raehan0110/weathervista.git
cd weathervista
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
OPENWEATHER_API_KEY=your_api_key_here
```

Never commit your actual API key to GitHub.

### 4. Run the application

The backend API endpoints use Vercel Serverless Functions. Run the application locally using the Vercel development environment:

```bash
npx vercel dev
```

Configure the environment variable in your local Vercel environment before running.

## 🔌 API Integration

WeatherVista uses OpenWeather services:

- **Geocoding API:** Retrieves matching cities and their geographic coordinates.
- **Current Weather API:** Retrieves real-time weather conditions.
- **5 Day / 3 Hour Forecast API:** Supplies forecast information used to generate daily summaries.

The backend processes API requests through two serverless endpoints:

- `/api/geocode` – City search and autocomplete.
- `/api/weather` – Current weather and forecast retrieval.

The API key is stored as a server-side environment variable and is never intentionally exposed to the client.

## 🔒 Security

- API credentials are managed through environment variables.
- API requests are processed through serverless backend endpoints.
- Environment files and sensitive credentials are excluded from version control.

## 👨‍💻 Author

**Mohammed Rihan**

- GitHub: [@raehan0110](https://github.com/raehan0110)
- LinkedIn: [Mohammed Rihan](https://www.linkedin.com/in/mohammed-rihan1001/)

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

*Designed and developed by Mohammed Rihan.*
