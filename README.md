# Download Sorter

Download Sorter is a Chrome extension designed to automatically organize newly downloaded files into folders based on their file types and user preferences.

## Features

- Automatic download organization
- Enable and disable automatic sorting
- 11 file sorting categories
- Download statistics and counter
- Recent download history
- Custom folder names
- Date-wise organization
- Custom file extension rules
- Light and dark mode
- Locally saved user preferences

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Chrome Extension Manifest V3
- Chrome Downloads API
- Chrome Storage API

## Installation

1. Download or clone this repository.
2. Open Google Chrome.
3. Navigate to `chrome://extensions/`.
4. Enable Developer Mode.
5. Click Load unpacked.
6. Select the Download-Sorter project folder.
7. Open the extension from the Chrome toolbar.

## How It Works

Download Sorter detects new downloads and suggests destination folders based on file extensions and user-defined preferences.

For example:

- JPG and PNG → Images
- PDF and DOCX → Documents
- MP4 and MKV → Videos
- MP3 and WAV → Music
- ZIP and RAR → Archives
- PY and JS → Code

## Screenshots

Project screenshots are available in the screenshots folder.

## Project Structure

- manifest.json — Extension configuration
- background.js — Download sorting logic
- popup.html — User interface
- popup.js — Interface functionality
- style.css — Styling and themes
- screenshots/ — Project screenshots

## Current Limitations

- Only newly downloaded files are organized.
- Existing downloaded files are not moved.
- The counter records sorting attempts.
- Some popup functionality may require further debugging.

## Development

This project was developed as a learning project to explore Chrome extension development, browser APIs and JavaScript, with AI-assisted coding guidance.

## Privacy

The extension stores preferences and download history locally using Chrome Storage.

## Project Status

Initial version developed. Testing and bug fixes are ongoing.
