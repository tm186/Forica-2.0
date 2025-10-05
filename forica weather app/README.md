# FORICA - Weather Likelihood Forecaster

**Forecast Odds for Reliable Informed Climate Assessment**

FORICA is a web application that helps you plan outdoor activities by analyzing historical weather data from NASA's Earth observation satellites. Unlike traditional weather forecasts, FORICA tells you the probability of experiencing extreme weather conditions based on decades of historical data.

## Features

- **Weather Likelihood Dashboard**: Query historical weather data for any location and date range
- **Trend Analysis**: Visualize annual weather patterns and trends
- **Multiple Parameters**: Analyze temperature, precipitation, wind speed, humidity, and more
- **NASA POWER API**: Powered by over 40 years of global meteorological data
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Dark Earth Theme**: Beautiful, easy-on-the-eyes interface with earthy colors

## Pages

### 1. Landing Page (index.html)
- Introduction to FORICA
- Feature highlights
- Call-to-action to get started

### 2. Dashboard (dashboard.html)
- Location input (coordinates or current location)
- Date range selection
- Weather parameter selection
- Real-time data fetching from NASA API
- Statistical analysis and likelihood calculations
- Auto-scroll to results

### 3. Trends (trends.html)
- Annual weather trend visualization
- Interactive charts showing daily patterns
- Monthly breakdown analysis
- Key insights and statistics
- Variability analysis

### 4. About (about.html)
- Detailed information about FORICA
- How it works (4-step process)
- NASA data sources explanation
- Benefits of historical weather data

## Technology Stack

- **HTML5**: Semantic markup
- **CSS3**: Custom styling with CSS variables for theming
- **Vanilla JavaScript**: No frameworks, pure JS for performance
- **NASA POWER API**: Real-time weather data access
- **Canvas API**: Custom chart rendering

## Setup Instructions

### Option 1: Direct Use
1. Download all files maintaining the folder structure
2. Open `index.html` in a modern web browser
3. Start exploring weather data!

### Option 2: Local Server (Recommended)
\`\`\`bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
\`\`\`

Then navigate to `http://localhost:8000` in your browser.

## File Structure

\`\`\`
forica-weather-app/
├── index.html              # Landing page
├── dashboard.html          # Weather query dashboard
├── trends.html            # Historical trends analysis
├── about.html             # About page
├── README.md              # This file
├── styles/
│   ├── main.css           # Global styles and variables
│   ├── landing.css        # Landing page styles
│   ├── dashboard.css      # Dashboard styles
│   ├── trends.css         # Trends page styles
│   └── about.css          # About page styles
└── scripts/
    ├── navigation.js      # Shared navigation functionality
    ├── dashboard.js       # Dashboard logic and API calls
    └── trends.js          # Trends analysis and charting
\`\`\`

## API Configuration

The application uses NASA's POWER API with the following configuration:

- **API Key**: Pre-configured (TVM6CYI4Pchj5trpylhm2wsNjyHASDy5di43bTph)
- **Endpoint**: https://power.larc.nasa.gov/api/temporal/daily/point
- **Data Range**: 1981 - Present
- **Coverage**: Global

### Available Weather Parameters

- **T2M**: Temperature at 2 Meters (°C)
- **T2M_MAX**: Maximum Temperature (°C)
- **T2M_MIN**: Minimum Temperature (°C)
- **PRECTOTCORR**: Precipitation (mm)
- **WS2M**: Wind Speed at 2 Meters (m/s)
- **RH2M**: Relative Humidity (%)
- **PS**: Surface Pressure (kPa)
- **ALLSKY_SFC_SW_DWN**: Solar Radiation (kW-hr/m²/day)

## Usage Guide

### Dashboard Query
1. Enter latitude and longitude (or use current location)
2. Select start and end dates
3. Choose a weather parameter
4. Click "Check Weather Likelihood"
5. View results with statistics and likelihood analysis

### Trends Analysis
1. Enter location coordinates
2. Select a year (1981-2024)
3. Choose a weather parameter
4. Click "Analyze Trends"
5. Explore the annual chart, monthly breakdown, and insights

## Browser Compatibility

- Chrome/Edge: ✓ Fully supported
- Firefox: ✓ Fully supported
- Safari: ✓ Fully supported
- Opera: ✓ Fully supported

Requires a modern browser with ES6+ support.

## Features in Detail

### Auto-Scroll
Results automatically scroll into view when data is loaded, providing a smooth user experience.

### Geolocation
Use your device's GPS to automatically fill in coordinates for your current location.

### Responsive Design
The application adapts to all screen sizes:
- Desktop: Full multi-column layouts
- Tablet: Adjusted grid layouts
- Mobile: Single-column stacked layouts with hamburger menu

### Dark Earth Theme
Custom color palette inspired by natural earth tones:
- Primary: Earth browns and tans
- Accent: Warm sand/gold
- Text: Cream and beige for readability
- Background: Deep earth tones

## Performance Optimizations

- Lightweight vanilla JavaScript (no heavy frameworks)
- CSS variables for efficient theming
- Optimized chart rendering with data sampling
- Lazy loading of results sections
- Efficient DOM manipulation

## Troubleshooting

### API Errors
- Check internet connection
- Verify coordinates are within valid ranges (lat: -90 to 90, lon: -180 to 180)
- Ensure dates are in valid format and range

### Geolocation Not Working
- Enable location permissions in browser settings
- Use HTTPS or localhost (required for geolocation API)
- Manually enter coordinates if geolocation fails

### Chart Not Displaying
- Ensure JavaScript is enabled
- Check browser console for errors
- Try refreshing the page

## Credits

- **Data Source**: NASA POWER Project (Prediction Of Worldwide Energy Resources)
- **Design**: Custom dark earth theme
- **Development**: Built for NASA Space Apps Challenge

## License

This project uses publicly available NASA data. The NASA POWER API is free to use for research and educational purposes.

## Contact & Support

For issues or questions about FORICA, please refer to the About page for more information about the project and its data sources.

---

**Built with ❤️ for better weather planning**
