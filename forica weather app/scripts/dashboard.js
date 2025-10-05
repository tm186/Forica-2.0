// NASA POWER API Configuration
const NASA_API_KEY = "TVM6CYI4Pchj5trpylhm2wsNjyHASDy5di43bTph"
const NASA_API_BASE = "https://power.larc.nasa.gov/api/temporal/daily/point"

// DOM Elements
const weatherForm = document.getElementById("weatherForm")
const useCurrentLocationBtn = document.getElementById("useCurrentLocation")
const loadingSection = document.getElementById("loadingSection")
const resultsSection = document.getElementById("resultsSection")
const errorSection = document.getElementById("errorSection")

// Form inputs
const latitudeInput = document.getElementById("latitude")
const longitudeInput = document.getElementById("longitude")
const startDateInput = document.getElementById("startDate")
const endDateInput = document.getElementById("endDate")
const weatherParamSelect = document.getElementById("weatherParam")

// Set default dates (last 30 days)
const today = new Date()
const thirtyDaysAgo = new Date(today)
thirtyDaysAgo.setDate(today.getDate() - 30)

endDateInput.value = today.toISOString().split("T")[0]
startDateInput.value = thirtyDaysAgo.toISOString().split("T")[0]

// Use Current Location
useCurrentLocationBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    useCurrentLocationBtn.textContent = "Getting location..."
    useCurrentLocationBtn.disabled = true

    navigator.geolocation.getCurrentPosition(
      (position) => {
        latitudeInput.value = position.coords.latitude.toFixed(4)
        longitudeInput.value = position.coords.longitude.toFixed(4)
        useCurrentLocationBtn.textContent = "Location Set!"
        setTimeout(() => {
          useCurrentLocationBtn.textContent = "Use Current Location"
          useCurrentLocationBtn.disabled = false
        }, 2000)
      },
      (error) => {
        alert("Unable to get your location. Please enter coordinates manually.")
        useCurrentLocationBtn.textContent = "Use Current Location"
        useCurrentLocationBtn.disabled = false
      },
    )
  } else {
    alert("Geolocation is not supported by your browser.")
  }
})

// Form Submission
weatherForm.addEventListener("submit", async (e) => {
  e.preventDefault()

  const latitude = Number.parseFloat(latitudeInput.value)
  const longitude = Number.parseFloat(longitudeInput.value)
  const startDate = startDateInput.value.replace(/-/g, "")
  const endDate = endDateInput.value.replace(/-/g, "")
  const parameter = weatherParamSelect.value

  // Hide previous results/errors
  resultsSection.style.display = "none"
  errorSection.style.display = "none"
  loadingSection.style.display = "block"

  try {
    const data = await fetchWeatherData(latitude, longitude, startDate, endDate, parameter)
    displayResults(data, latitude, longitude, startDateInput.value, endDateInput.value, parameter)

    // Smooth scroll to results
    setTimeout(() => {
      resultsSection.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 300)
  } catch (error) {
    console.error("[v0] Error fetching weather data:", error)
    showError(error.message)
  } finally {
    loadingSection.style.display = "none"
  }
})

// Fetch Weather Data from NASA POWER API
async function fetchWeatherData(lat, lon, startDate, endDate, parameter) {
  const url = `${NASA_API_BASE}?parameters=${parameter}&community=RE&longitude=${lon}&latitude=${lat}&start=${startDate}&end=${endDate}&format=JSON`

  console.log("[v0] Fetching from NASA API:", url)

  const response = await fetch(url, {
    headers: {
      "X-Api-Key": NASA_API_KEY,
    },
  })

  if (!response.ok) {
    throw new Error(`NASA API Error: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  console.log("[v0] NASA API Response:", data)

  if (!data.properties || !data.properties.parameter) {
    throw new Error("Invalid data received from NASA API")
  }

  return data
}

// Display Results
function displayResults(data, lat, lon, startDate, endDate, parameter) {
  const paramData = data.properties.parameter[parameter]

  if (!paramData) {
    throw new Error("No data available for the selected parameter")
  }

  // Update summary
  document.getElementById("resultCoords").textContent = `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`
  document.getElementById("resultDates").textContent = `${startDate} to ${endDate}`
  document.getElementById("resultParam").textContent = getParameterName(parameter)

  // Calculate statistics
  const values = Object.values(paramData).filter((v) => v !== -999 && v !== null)
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  const max = Math.max(...values)
  const min = Math.min(...values)

  const unit = getParameterUnit(parameter)

  document.getElementById("avgValue").textContent = avg.toFixed(2)
  document.getElementById("avgUnit").textContent = unit
  document.getElementById("maxValue").textContent = max.toFixed(2)
  document.getElementById("maxUnit").textContent = unit
  document.getElementById("minValue").textContent = min.toFixed(2)
  document.getElementById("minUnit").textContent = unit

  // Populate table
  const tableBody = document.getElementById("tableBody")
  tableBody.innerHTML = ""

  Object.entries(paramData).forEach(([date, value]) => {
    if (value !== -999 && value !== null) {
      const row = document.createElement("tr")
      const formattedDate = `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`
      row.innerHTML = `
        <td>${formattedDate}</td>
        <td>${value.toFixed(2)} ${unit}</td>
      `
      tableBody.appendChild(row)
    }
  })

  // Generate likelihood analysis
  generateLikelihoodAnalysis(parameter, values, avg, max, min)

  resultsSection.style.display = "block"
}

// Generate Likelihood Analysis
function generateLikelihoodAnalysis(parameter, values, avg, max, min) {
  const likelihoodContent = document.getElementById("likelihoodContent")
  likelihoodContent.innerHTML = ""

  let conditions = []

  // Temperature-based analysis
  if (parameter.includes("T2M")) {
    const veryHot = values.filter((v) => v > 35).length
    const veryHotPercent = ((veryHot / values.length) * 100).toFixed(1)

    const veryCold = values.filter((v) => v < 0).length
    const veryColdPercent = ((veryCold / values.length) * 100).toFixed(1)

    const comfortable = values.filter((v) => v >= 15 && v <= 25).length
    const comfortablePercent = ((comfortable / values.length) * 100).toFixed(1)

    conditions = [
      { label: "Very Hot (>35°C)", percent: veryHotPercent },
      { label: "Very Cold (<0°C)", percent: veryColdPercent },
      { label: "Comfortable (15-25°C)", percent: comfortablePercent },
    ]
  }
  // Precipitation analysis
  else if (parameter.includes("PREC")) {
    const veryWet = values.filter((v) => v > 10).length
    const veryWetPercent = ((veryWet / values.length) * 100).toFixed(1)

    const moderate = values.filter((v) => v > 2 && v <= 10).length
    const moderatePercent = ((moderate / values.length) * 100).toFixed(1)

    const dry = values.filter((v) => v <= 2).length
    const dryPercent = ((dry / values.length) * 100).toFixed(1)

    conditions = [
      { label: "Very Wet (>10mm)", percent: veryWetPercent },
      { label: "Moderate Rain (2-10mm)", percent: moderatePercent },
      { label: "Dry (≤2mm)", percent: dryPercent },
    ]
  }
  // Wind speed analysis
  else if (parameter.includes("WS")) {
    const veryWindy = values.filter((v) => v > 10).length
    const veryWindyPercent = ((veryWindy / values.length) * 100).toFixed(1)

    const moderate = values.filter((v) => v > 5 && v <= 10).length
    const moderatePercent = ((moderate / values.length) * 100).toFixed(1)

    const calm = values.filter((v) => v <= 5).length
    const calmPercent = ((calm / values.length) * 100).toFixed(1)

    conditions = [
      { label: "Very Windy (>10 m/s)", percent: veryWindyPercent },
      { label: "Moderate Wind (5-10 m/s)", percent: moderatePercent },
      { label: "Calm (≤5 m/s)", percent: calmPercent },
    ]
  }
  // Generic analysis for other parameters
  else {
    const high = values.filter((v) => v > avg + (max - min) * 0.3).length
    const highPercent = ((high / values.length) * 100).toFixed(1)

    const normal = values.filter((v) => v >= avg - (max - min) * 0.3 && v <= avg + (max - min) * 0.3).length
    const normalPercent = ((normal / values.length) * 100).toFixed(1)

    const low = values.filter((v) => v < avg - (max - min) * 0.3).length
    const lowPercent = ((low / values.length) * 100).toFixed(1)

    conditions = [
      { label: "High Values", percent: highPercent },
      { label: "Normal Values", percent: normalPercent },
      { label: "Low Values", percent: lowPercent },
    ]
  }

  // Create likelihood items
  conditions.forEach((condition) => {
    const item = document.createElement("div")
    item.className = "likelihood-item"
    item.innerHTML = `
      <span class="likelihood-label">${condition.label}</span>
      <div class="likelihood-bar">
        <div class="likelihood-fill" style="width: ${condition.percent}%"></div>
      </div>
      <span class="likelihood-value">${condition.percent}%</span>
    `
    likelihoodContent.appendChild(item)
  })
}

// Show Error
function showError(message) {
  document.getElementById("errorMessage").textContent = message
  errorSection.style.display = "block"
  errorSection.scrollIntoView({ behavior: "smooth", block: "center" })
}

// Helper Functions
function getParameterName(param) {
  const names = {
    T2M: "Temperature at 2 Meters",
    T2M_MAX: "Maximum Temperature",
    T2M_MIN: "Minimum Temperature",
    PRECTOTCORR: "Precipitation",
    WS2M: "Wind Speed at 2 Meters",
    RH2M: "Relative Humidity",
    PS: "Surface Pressure",
    ALLSKY_SFC_SW_DWN: "Solar Radiation",
  }
  return names[param] || param
}

function getParameterUnit(param) {
  const units = {
    T2M: "°C",
    T2M_MAX: "°C",
    T2M_MIN: "°C",
    PRECTOTCORR: "mm",
    WS2M: "m/s",
    RH2M: "%",
    PS: "kPa",
    ALLSKY_SFC_SW_DWN: "kW-hr/m²/day",
  }
  return units[param] || ""
}
