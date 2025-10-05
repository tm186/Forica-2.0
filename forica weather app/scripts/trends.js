// NASA POWER API Configuration
const NASA_API_KEY = "TVM6CYI4Pchj5trpylhm2wsNjyHASDy5di43bTph"
const NASA_API_BASE = "https://power.larc.nasa.gov/api/temporal/daily/point"

// DOM Elements
const trendsForm = document.getElementById("trendsForm")
const useTrendLocationBtn = document.getElementById("useTrendLocation")
const trendLoadingSection = document.getElementById("trendLoadingSection")
const trendResultsSection = document.getElementById("trendResultsSection")
const trendErrorSection = document.getElementById("trendErrorSection")

// Form inputs
const trendLatitudeInput = document.getElementById("trendLatitude")
const trendLongitudeInput = document.getElementById("trendLongitude")
const trendYearInput = document.getElementById("trendYear")
const trendParamSelect = document.getElementById("trendParam")

// Set default year to current year
const currentYear = new Date().getFullYear()
trendYearInput.value = currentYear - 1 // Use previous year for complete data

// Chart instance
let trendChart = null

// Use Current Location
useTrendLocationBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    useTrendLocationBtn.textContent = "Getting location..."
    useTrendLocationBtn.disabled = true

    navigator.geolocation.getCurrentPosition(
      (position) => {
        trendLatitudeInput.value = position.coords.latitude.toFixed(4)
        trendLongitudeInput.value = position.coords.longitude.toFixed(4)
        useTrendLocationBtn.textContent = "Location Set!"
        setTimeout(() => {
          useTrendLocationBtn.textContent = "Use Current Location"
          useTrendLocationBtn.disabled = false
        }, 2000)
      },
      (error) => {
        alert("Unable to get your location. Please enter coordinates manually.")
        useTrendLocationBtn.textContent = "Use Current Location"
        useTrendLocationBtn.disabled = false
      },
    )
  } else {
    alert("Geolocation is not supported by your browser.")
  }
})

// Form Submission
trendsForm.addEventListener("submit", async (e) => {
  e.preventDefault()

  const latitude = Number.parseFloat(trendLatitudeInput.value)
  const longitude = Number.parseFloat(trendLongitudeInput.value)
  const year = Number.parseInt(trendYearInput.value)
  const parameter = trendParamSelect.value

  const startDate = `${year}0101`
  const endDate = `${year}1231`

  // Hide previous results/errors
  trendResultsSection.style.display = "none"
  trendErrorSection.style.display = "none"
  trendLoadingSection.style.display = "block"

  try {
    const data = await fetchTrendData(latitude, longitude, startDate, endDate, parameter)
    displayTrendResults(data, latitude, longitude, year, parameter)

    // Smooth scroll to results
    setTimeout(() => {
      trendResultsSection.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 300)
  } catch (error) {
    console.error("[v0] Error fetching trend data:", error)
    showTrendError(error.message)
  } finally {
    trendLoadingSection.style.display = "none"
  }
})

// Fetch Trend Data from NASA POWER API
async function fetchTrendData(lat, lon, startDate, endDate, parameter) {
  const url = `${NASA_API_BASE}?parameters=${parameter}&community=RE&longitude=${lon}&latitude=${lat}&start=${startDate}&end=${endDate}&format=JSON`

  console.log("[v0] Fetching trend data from NASA API:", url)

  const response = await fetch(url, {
    headers: {
      "X-Api-Key": NASA_API_KEY,
    },
  })

  if (!response.ok) {
    throw new Error(`NASA API Error: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  console.log("[v0] NASA API Trend Response:", data)

  if (!data.properties || !data.properties.parameter) {
    throw new Error("Invalid data received from NASA API")
  }

  return data
}

// Display Trend Results
function displayTrendResults(data, lat, lon, year, parameter) {
  const paramData = data.properties.parameter[parameter]

  if (!paramData) {
    throw new Error("No data available for the selected parameter")
  }

  // Update summary
  document.getElementById("trendResultCoords").textContent = `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`
  document.getElementById("trendResultYear").textContent = year
  document.getElementById("trendResultParam").textContent = getParameterName(parameter)

  // Process data
  const values = Object.values(paramData).filter((v) => v !== -999 && v !== null)
  const dates = Object.keys(paramData).filter((date) => paramData[date] !== -999 && paramData[date] !== null)

  const avg = values.reduce((a, b) => a + b, 0) / values.length
  const max = Math.max(...values)
  const min = Math.min(...values)
  const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)

  const unit = getParameterUnit(parameter)

  // Update stats
  document.getElementById("annualAvg").textContent = avg.toFixed(2)
  document.getElementById("annualUnit").textContent = unit
  document.getElementById("highestValue").textContent = max.toFixed(2)
  document.getElementById("highestUnit").textContent = unit
  document.getElementById("lowestValue").textContent = min.toFixed(2)
  document.getElementById("lowestUnit").textContent = unit
  document.getElementById("variability").textContent = stdDev.toFixed(2)
  document.getElementById("variabilityUnit").textContent = unit

  // Create chart
  createTrendChart(dates, values, parameter, unit)

  // Generate monthly breakdown
  generateMonthlyBreakdown(paramData, parameter, unit)

  // Generate insights
  generateInsights(parameter, values, avg, max, min, stdDev, unit)

  trendResultsSection.style.display = "block"
}

// Create Trend Chart
function createTrendChart(dates, values, parameter, unit) {
  const canvas = document.getElementById("trendChart")
  const ctx = canvas.getContext("2d")

  // Destroy existing chart if it exists
  if (trendChart) {
    trendChart.destroy()
  }

  // Format dates for display
  const labels = dates.map((date) => {
    const year = date.slice(0, 4)
    const month = date.slice(4, 6)
    const day = date.slice(6, 8)
    return `${month}/${day}`
  })

  // Sample data for better performance (show every 7th day)
  const sampledLabels = labels.filter((_, index) => index % 7 === 0)
  const sampledValues = values.filter((_, index) => index % 7 === 0)

  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400)
  gradient.addColorStop(0, "rgba(212, 165, 116, 0.3)")
  gradient.addColorStop(1, "rgba(212, 165, 116, 0.05)")

  trendChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: sampledLabels,
      datasets: [
        {
          label: getParameterName(parameter),
          data: sampledValues,
          borderColor: "#d4a574",
          backgroundColor: gradient,
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 5,
          pointBackgroundColor: "#d4a574",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          labels: {
            color: "#e8dcc8",
            font: {
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: "#2d2416",
          titleColor: "#e8dcc8",
          bodyColor: "#b8a890",
          borderColor: "#4a3f2e",
          borderWidth: 1,
          callbacks: {
            label: (context) => `${context.parsed.y.toFixed(2)} ${unit}`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: "#8b7d6b",
            maxRotation: 45,
            minRotation: 45,
          },
          grid: {
            color: "#4a3f2e",
          },
        },
        y: {
          ticks: {
            color: "#8b7d6b",
            callback: (value) => value.toFixed(1),
          },
          grid: {
            color: "#4a3f2e",
          },
        },
      },
    },
  })
}

// Generate Monthly Breakdown
function generateMonthlyBreakdown(paramData, parameter, unit) {
  const monthlyContent = document.getElementById("monthlyContent")
  monthlyContent.innerHTML = ""

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

  // Group data by month
  const monthlyData = {}
  Object.entries(paramData).forEach(([date, value]) => {
    if (value !== -999 && value !== null) {
      const month = Number.parseInt(date.slice(4, 6))
      if (!monthlyData[month]) {
        monthlyData[month] = []
      }
      monthlyData[month].push(value)
    }
  })

  // Calculate monthly averages
  for (let month = 1; month <= 12; month++) {
    const values = monthlyData[month] || []
    const avg = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0

    const monthCard = document.createElement("div")
    monthCard.className = "month-card"
    monthCard.innerHTML = `
      <div class="month-name">${monthNames[month - 1]}</div>
      <div class="month-value">${avg.toFixed(1)}</div>
      <div class="month-unit">${unit}</div>
    `
    monthlyContent.appendChild(monthCard)
  }
}

// Generate Insights
function generateInsights(parameter, values, avg, max, min, stdDev, unit) {
  const insightsContent = document.getElementById("insightsContent")
  insightsContent.innerHTML = ""

  const insights = []

  // Temperature insights
  if (parameter.includes("T2M")) {
    const hotDays = values.filter((v) => v > 30).length
    const coldDays = values.filter((v) => v < 10).length
    const range = max - min

    insights.push({
      icon: "🌡️",
      text: `The temperature ranged from ${min.toFixed(1)}${unit} to ${max.toFixed(1)}${unit}, showing a variation of ${range.toFixed(1)}${unit} throughout the year.`,
    })

    if (hotDays > 0) {
      insights.push({
        icon: "☀️",
        text: `There were ${hotDays} days with temperatures above 30${unit}, representing ${((hotDays / values.length) * 100).toFixed(1)}% of the year.`,
      })
    }

    if (coldDays > 0) {
      insights.push({
        icon: "❄️",
        text: `${coldDays} days experienced temperatures below 10${unit}, accounting for ${((coldDays / values.length) * 100).toFixed(1)}% of the year.`,
      })
    }
  }
  // Precipitation insights
  else if (parameter.includes("PREC")) {
    const wetDays = values.filter((v) => v > 1).length
    const totalPrecip = values.reduce((a, b) => a + b, 0)

    insights.push({
      icon: "💧",
      text: `Total annual precipitation was ${totalPrecip.toFixed(1)}${unit}, with an average of ${avg.toFixed(2)}${unit} per day.`,
    })

    insights.push({
      icon: "🌧️",
      text: `${wetDays} days had measurable precipitation (>1mm), representing ${((wetDays / values.length) * 100).toFixed(1)}% of the year.`,
    })
  }
  // Wind insights
  else if (parameter.includes("WS")) {
    const windyDays = values.filter((v) => v > 8).length

    insights.push({
      icon: "💨",
      text: `Average wind speed was ${avg.toFixed(2)}${unit}, with maximum winds reaching ${max.toFixed(1)}${unit}.`,
    })

    if (windyDays > 0) {
      insights.push({
        icon: "🌪️",
        text: `${windyDays} days experienced strong winds (>8 m/s), accounting for ${((windyDays / values.length) * 100).toFixed(1)}% of the year.`,
      })
    }
  }

  // General variability insight
  insights.push({
    icon: "📊",
    text: `The standard deviation of ${stdDev.toFixed(2)}${unit} indicates ${stdDev / avg > 0.3 ? "high" : "moderate"} variability in ${getParameterName(parameter).toLowerCase()} throughout the year.`,
  })

  // Render insights
  insights.forEach((insight) => {
    const insightItem = document.createElement("div")
    insightItem.className = "insight-item"
    insightItem.innerHTML = `
      <span class="insight-icon">${insight.icon}</span>
      <p class="insight-text">${insight.text}</p>
    `
    insightsContent.appendChild(insightItem)
  })
}

// Show Error
function showTrendError(message) {
  document.getElementById("trendErrorMessage").textContent = message
  trendErrorSection.style.display = "block"
  trendErrorSection.scrollIntoView({ behavior: "smooth", block: "center" })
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
  }
  return units[param] || ""
}

// Simple Chart.js implementation (lightweight version)
class Chart {
  constructor(ctx, config) {
    this.ctx = ctx
    this.config = config
    this.canvas = ctx.canvas
    this.draw()
  }

  draw() {
    const { labels, datasets } = this.config.data
    const data = datasets[0].data
    const canvas = this.canvas
    const ctx = this.ctx

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Set canvas size
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height

    const padding = 60
    const chartWidth = canvas.width - padding * 2
    const chartHeight = canvas.height - padding * 2

    // Find min and max values
    const maxValue = Math.max(...data)
    const minValue = Math.min(...data)
    const valueRange = maxValue - minValue

    // Draw grid lines
    ctx.strokeStyle = "#4a3f2e"
    ctx.lineWidth = 1
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(canvas.width - padding, y)
      ctx.stroke()
    }

    // Draw axes
    ctx.strokeStyle = "#8b7d6b"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, canvas.height - padding)
    ctx.lineTo(canvas.width - padding, canvas.height - padding)
    ctx.stroke()

    // Draw line
    ctx.strokeStyle = "#d4a574"
    ctx.lineWidth = 2
    ctx.beginPath()

    data.forEach((value, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index
      const y = canvas.height - padding - ((value - minValue) / valueRange) * chartHeight

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })

    ctx.stroke()

    // Draw points
    ctx.fillStyle = "#d4a574"
    data.forEach((value, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index
      const y = canvas.height - padding - ((value - minValue) / valueRange) * chartHeight

      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fill()
    })

    // Draw y-axis labels
    ctx.fillStyle = "#8b7d6b"
    ctx.font = "12px sans-serif"
    ctx.textAlign = "right"
    for (let i = 0; i <= 5; i++) {
      const value = maxValue - (valueRange / 5) * i
      const y = padding + (chartHeight / 5) * i
      ctx.fillText(value.toFixed(1), padding - 10, y + 4)
    }

    // Draw x-axis labels (sample every nth label)
    ctx.textAlign = "center"
    const labelStep = Math.ceil(labels.length / 10)
    labels.forEach((label, index) => {
      if (index % labelStep === 0) {
        const x = padding + (chartWidth / (data.length - 1)) * index
        ctx.save()
        ctx.translate(x, canvas.height - padding + 20)
        ctx.rotate(-Math.PI / 4)
        ctx.fillText(label, 0, 0)
        ctx.restore()
      }
    })
  }

  destroy() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }
}
