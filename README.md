# Cockpit Docker Management

## Overview

**Cockpit Docker Management** is a Cockpit extension that allows users to **monitor, manage, and edit Docker containers and images** directly from the Cockpit web interface.  
With this module, you can perform essential Docker operations without leaving your browser — all integrated seamlessly into Cockpit.

---

## Features

### 🐳 Container Management
- View running and stopped containers  
- Start, stop, restart, and remove containers  
- Inspect container details (ID, status, ports, logs, etc.)  
- Edit container configurations directly from the UI  

### 📦 Image Management
- List all local Docker images  
- Pull new images from Docker Hub or private registries  
- Remove or inspect existing images  
- Edit image metadata and manage tags  

### ⚙️ System Integration
- Built as a native Cockpit module  
- Uses Docker CLI and APIs under the hood  
- Designed for Ubuntu-based systems but easily adaptable  

---

## Requirements
- Cockpit (version 250+ recommended)  
- Docker Engine  
- Systemd (for service control)  
- Linux (Ubuntu, Fedora, or RHEL-based systems)

---

## Usage

Once installed, navigate to **Docker Management** in Cockpit:

- **Containers tab** → Manage running containers  
- **Images tab** → Manage Docker images  

All operations are executed through Cockpit’s backend and reflected immediately in your Docker environment.

---


## Installation

1. Clone this repository:

    ```bash
    git clone https://gitlab.com/yusuf.kayserilioglu/cockpit-dockermanager.git
    Copy the module to Cockpit’s web service directory:
    ```

2. Copy code

    ```bash
    sudo cp -r cockpit-docker-management /usr/share/cockpit/
    ```
3.  Restart Cockpit:

    ```bash
    sudo systemctl restart cockpit
    ```
4. **Open Cockpit in your browser:**
    https://localhost:9090


---