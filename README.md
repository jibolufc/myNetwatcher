# Netwatcher — Network Monitor Dashboard

A comprehensive network monitoring dashboard for macOS, designed to run on M4 Pro with both Home and Lab network profiles.

## Overview

Netwatcher provides real-time visibility into your network with two distinct profiles:

- **Home Profile**: Monitors devices on the BT home network, detects new arrivals, and checks connectivity (BT Hub, DNS, Internet)
- **Lab Profile**: Monitors the Dale Private Cyber AI Lab network via pfSense gateway on TRUSTED VLAN 10

## Features

### Dashboard
- Real-time connection status (Hub/Gateway, DNS, Internet/Services)
- Active device count and alerts
- New device detection (Home profile)
- Guest device tracking (Home profile)
- 24-hour monitoring timeline with gap visualization
- Recent devices and incidents at a glance

### Device Discovery
- Automatic device detection via local network probing
- Device naming and guest marking
- Search and filter (All, Active, New, Guests)
- Device details: IP, MAC, manufacturer, first/last seen
- New device alerts with acknowledgment workflow
- Lab inventory from imported pfSense DHCP lease records

### Connection Diagnostics
- Continuous monitoring every 30 seconds (configurable)
- Three-point checks: Gateway, DNS, Internet/Services
- Latency tracking with color-coded visualization
- Failure detection with root cause analysis
- Historical check data with time range filtering

### Incident Management
- Automatic incident detection and logging
- Severity levels: Info, Warning, Critical
- Incident types: New devices, connection failures, DNS failures, gateway failures, monitoring gaps
- Acknowledgment workflow
- Expandable incident details with timestamps and duration

### Monitoring Timeline
- Complete history of monitoring gaps and incidents
- Gap reasons: Sleep, Shutdown, Network Switch, Manual Pause
- Grouped by date with duration tracking
- Visual timeline with color-coded events

### Settings
- Launch at login
- Keep Mac awake on mains power
- Automatic profile switching based on network detection
- Wi-Fi monitoring toggle (Home profile)
- Configurable discovery and check intervals
- Notification preferences
- Data retention (7/14/30/90 days)
- Encrypted local storage via macOS Keychain
- Lab-specific configuration (pfSense import, gateway, permitted services)

## Architecture

### Profile Switching
- Automatic detection of approved networks
- Manual confirmation for unrecognized gateways (Home profile only)
- Pauses monitoring when multiple networks are connected or network is unfamiliar
- Lab profile requires TRUSTED VLAN 10 connection

### Data Flow
- **Home**: Direct observation via Ethernet + Wi-Fi
- **Lab**: Imported pfSense lease records + direct connection checks
- All data stored locally with encryption at rest
- 30-day retention (configurable)

### Security
- No traffic interception (monitoring only)
- Local storage encrypted via macOS Keychain
- Lab firewall rules respected (no cross-network access)
- Home device alerts pause when M4 is in Lab profile

## Technical Stack

- **Frontend**: React 18 + TypeScript
- **UI**: Tailwind CSS + Framer Motion
- **Icons**: Lucide React
- **Build**: Vite
- **Target**: macOS M4 Pro (native Swift app planned for production)

## Current Status

This is a **dashboard prototype** demonstrating the UI/UX design for the Netwatcher application. The actual monitoring service would be implemented as a native macOS app using Swift, with this dashboard serving as the visualization layer.

### Next Steps for Production
1. Implement native macOS monitoring service in Swift
2. Add real network discovery (Bonjour, ARP table reading)
3. Implement connection checks (ping, DNS resolution, HTTPS)
4. Add macOS notification integration
5. Implement automatic profile switching via network recognition
6. Add pfSense lease import for Lab profile
7. Code signing and notarization for distribution

## Design Decisions

- **M4 Pro only**: Runs on the same machine being monitored (no separate device)
- **Outside traffic path**: Monitoring doesn't intercept or route traffic
- **Profile isolation**: Home and Lab monitoring are completely separate
- **Graceful degradation**: Monitoring pauses during sleep/gaps and records them
- **Privacy-first**: All data local, no cloud services

## Mock Data

The prototype includes realistic mock data demonstrating:
- 8 home devices (including new and guest devices)
- 3 lab devices from pfSense import
- Connection check history with one DNS failure incident
- 5 incidents of various types and severities
- 2 monitoring gaps (sleep and shutdown)

## License

Private project for Dale Private Cyber AI Lab
