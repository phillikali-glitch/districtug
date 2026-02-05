# HORBTEC ADMIN UNITS - UGANDA

A web application for exploring and downloading administrative boundaries of Uganda.

## Features

- Hierarchical selection of administrative units (Region, District, County, Sub-county, Parish, Village)
- Visualization of administrative boundaries on an interactive map
- Download boundary data in JSON format

## Data Sources

- Administrative hierarchy: Uganda Admin Boundaries (https://github.com/[username]/uganda-admin-boundaries)
- Boundary data: OpenStreetMap via Overpass API

## Setup

1. Clone the repository.
2. Ensure you have a web server to serve the files (due to CORS when loading the JSON data). You can use a simple server like `http-server` for Node.js or Python's `http.server`.
3. Open `index.html` in a browser.

## Usage

1. Select a region from the dropdown.
2. Continue selecting down the hierarchy.
3. Click "Fetch Boundary" to display the boundary of the selected administrative unit on the map.
4. Click "Download Data" to download the selected hierarchy and boundary data as a JSON file.
5. Use "Reset" to clear the selection.

## Project Structure

- `index.html` - Main HTML file
- `styles.css` - CSS styles
- `script.js` - Main JavaScript application logic
- `data/uganda-admin-hierarchy.json` - Administrative hierarchy data
- `README.md` - This file

## Note

The administrative hierarchy data must be prepared in the JSON format as expected by the application. The current example uses a static JSON file.

## License

MIT