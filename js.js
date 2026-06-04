// =========================
// MAP
// =========================

const map = L.map("map", {
    zoomControl: true
}).setView([31.95, 35.25], 8);

// =========================
// BASEMAP
// =========================

const osm = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "&copy; OpenStreetMap contributors"
    }
).addTo(map);

// =========================
// WEST BANK ORTHOPHOTO
// =========================

const westBank2024 = L.esri.dynamicMapLayer({
    url: "https://orthophotos.geomolg.ps/adaptor/rest/services/Orthophotos_WB_2024_15cm_tif_PG1923/MapServer",
    opacity: 1
});

// =========================
// GAZA ORTHOPHOTO
// =========================

const gaza2025 = L.esri.dynamicMapLayer({
    url: "https://orthophotos.geomolg.ps/adaptor/rest/services/Orthophotos_GS_2025_m03_Satellite_tif_PG1923/MapServer",
    opacity: 1
});



// =========================
// GOVERNORATES
// =========================

const governorates = L.esri.dynamicMapLayer({
    url: "https://orthophotos.geomolg.ps/adaptor/rest/services/GovernoratesLandBoundary_02/MapServer",
    opacity: 1
});

governorates.addTo(map);

fetch("data/governorates.geojson")
    .then(response => response.json())
    .then(data => {
        governorates.addData(data);
        governorates.addTo(map);
    });


// =========================
// ABC
// =========================

  const abcAreas = L.esri.dynamicMapLayer({
    url: "https://orthophotos.geomolg.ps/adaptor/rest/services/ABC_Areas_JurisdictionBorders_07/MapServer",
    opacity: 0.7
});

 



// =========================
// FIND ME
// =========================

document
    .getElementById("findMe")
    .addEventListener("click", function () {

        map.locate({
            setView: true,
            maxZoom: 16
        });

    });

map.on("locationfound", function (e) {

    L.marker(e.latlng)
        .addTo(map)
        .bindPopup("You are here")
        .openPopup();

});

map.on("locationerror", function (e) {
    alert(e.message);
});

// =========================
// COORDINATES
// =========================
proj4.defs(
    "EPSG:28191",
    "+proj=cass +lat_0=31.73439361111111 +lon_0=35.21208055555556 " +
    "+x_0=170251.555 +y_0=126867.909 +ellps=bessel " +
    "+towgs84=-235,-85,264,0,0,0,0 +units=m +no_defs"
);

map.on("mousemove", function (e) {

    const result = proj4(
        "EPSG:4326",
        "EPSG:28191",
        [e.latlng.lng, e.latlng.lat]
    );

    document.getElementById("x").innerHTML =
        result[0].toFixed(2);

    document.getElementById("y").innerHTML =
        result[1].toFixed(2);

});
// =========================
// COMPASS
// =========================

const CompassControl = L.Control.extend({

    options: {
        position: "topleft"
    },

    onAdd: function () {

        const div = L.DomUtil.create(
            "div",
            "leaflet-bar leaflet-control"
        );

        div.style.background = "white";
        div.style.padding = "10px";
        div.style.fontSize = "22px";
        div.style.textAlign = "center";

        div.innerHTML = "▲";

        return div;
    }
});

map.addControl(new CompassControl());

// =========================
// legend
// =========================

const legend = L.control({
    position: "bottomright"
});

legend.onAdd = function () {

    const div = L.DomUtil.create("div", "info legend");

    div.innerHTML = `
        <h4>ABC Areas</h4>

        <div>
            <span class="legend-box areaA"></span>
            Area A
        </div>

        <div>
            <span class="legend-box areaB"></span>
            Area B
        </div>

        <div>
            <span class="legend-box areaC"></span>
            Area C
        </div>
       
        
    `;

    return div;
};

legend.addTo(map);
// =========================
// wheather
// =========================
// =========================
// WEATHER STATIONS
// =========================

const governoratesWeather = [
    { name: "Jerusalem", lat: 31.7683, lon: 35.2137 },
    { name: "Ramallah & Al-Bireh", lat: 31.9038, lon: 35.2034 },
    { name: "Nablus", lat: 32.2211, lon: 35.2544 },
    { name: "Jenin", lat: 32.4594, lon: 35.3009 },
    { name: "Tulkarm", lat: 32.3104, lon: 35.0286 },
    { name: "Qalqilya", lat: 32.1896, lon: 34.9706 },
    { name: "Salfit", lat: 32.0837, lon: 35.1803 },
    { name: "Tubas", lat: 32.3209, lon: 35.3699 },
    { name: "Jericho", lat: 31.8667, lon: 35.4500 },
    { name: "Bethlehem", lat: 31.7054, lon: 35.2024 },
    { name: "Hebron", lat: 31.5326, lon: 35.0998 },

    { name: "North Gaza", lat: 31.5510, lon: 34.5000 },
    { name: "Gaza", lat: 31.5017, lon: 34.4668 },
    { name: "Deir Al-Balah", lat: 31.4178, lon: 34.3500 },
    { name: "Khan Yunis", lat: 31.3460, lon: 34.3060 },
    { name: "Rafah", lat: 31.2969, lon: 34.2436 }
];

const weatherLayer = L.layerGroup().addTo(map);



const weatherIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
});

async function loadWeatherStations() {

    weatherLayer.clearLayers();

    const API_KEY = "4aa11b452fd4844355070e20f17937fa";

    for (const gov of governoratesWeather) {

        try {

            const url =
                `https://api.openweathermap.org/data/2.5/weather?lat=${gov.lat}&lon=${gov.lon}&units=metric&appid=${API_KEY}`;

            const response = await fetch(url);

            if (!response.ok) {
                console.error(
                    "Weather API Error:",
                    gov.name,
                    response.status
                );
                continue;
            }

            const data = await response.json();

            console.log("Weather loaded:", gov.name);

            const marker = L.marker(
                [gov.lat, gov.lon],
                { icon: weatherIcon }
            );

            marker.bindPopup(`
                <div style="min-width:220px">

                    <h3>${gov.name}</h3>

                    <img
                        src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png"
                        alt="Weather Icon"
                    >

                    <br>

                    <b>Condition:</b>
                    ${data.weather[0].description}
                    <br>

                    <b>Temperature:</b>
                    ${data.main.temp} °C
                    <br>

                    <b>Feels Like:</b>
                    ${data.main.feels_like} °C
                    <br>

                    <b>Humidity:</b>
                    ${data.main.humidity} %
                    <br>

                    <b>Pressure:</b>
                    ${data.main.pressure} hPa
                    <br>

                    <b>Wind:</b>
                    ${data.wind.speed} m/s

                </div>
            `);

            marker.addTo(weatherLayer);

        } catch (error) {

            console.error(
                "Weather Station Error:",
                gov.name,
                error
            );

        }
    }
}

// Load weather stations
loadWeatherStations();

// Refresh every 10 minutes
setInterval(loadWeatherStations, 600000);


// =========================
// LAYER CONTROL
// =========================

const overlays = {
    
    "West Bank Orthophoto (2024)": westBank2024,
    "Gaza Strip Orthophoto (2025)": gaza2025,
    "Governorate Boundaries": governorates,
    "ABC Boundaries": abcAreas,
    "Weather Stations":  weatherLayer
   

};

L.control.layers(
    {
        "Open Street Map": osm
    },
    overlays,
    {
        collapsed: false
    }
).addTo(map);
