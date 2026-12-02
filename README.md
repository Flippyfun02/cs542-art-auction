# The Art Institute of Chicago

The Art Institute of Chicago is a private, nonprofit art museum and research institution in Chicago, Illinois. 
Founded in 1879, it is one of the oldest and largest art museums in the United States. They own and maintain 
thousands of pieces, from artworks to books to sculptures. The objective of this project is to create a museum 
archive website that stores all the art from the Art Institute of Chicago.  

## Demo Link
https://youtu.be/Az8TvU0dFCU

## Contributors

- Zoya Ahmad ([@zahmad](https://github.com/ahmazoya))
- Amie Binan ([@Flippyfun02](https://github.com/Flippyfun02))
- Chenxin Du ([@cx807](https://github.com/cx807))
- Darlina Phan ([@dar-th0va-dar](https://github.com/dar-th0va-dar))

## Project Structure

```
root/
├── backend
│   ├── README.md
│   ├── app/
│   ├── database/
│   ├── main.py
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/
│   ├── README.md
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── main.tsx
│   │   ├── services/
│   │   ├── styles/
│   │   └── types.ts
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── package-lock.json
└── package.json
```

## AI Usage

A comprehesive list of AI usage for this project is available in AI_Usage.pdf.

## Getting Started

Follow these steps to install the dependencies and start the development environment.

### Prerequisites

- Node.js (v18+)
- npm (v8+)
- Astral uv package manager
- Access to the project's Supabase instance

### 1. Install Frontend Dependencies
From the **root directory** of the project, run the following command to install the node packages:
```bash
npm install
```

### 2. Sync Backend Dependencies
Navigate into the `backend` folder and synchronize your Python environment using `uv`:
```bash
cd backend
uv sync
```

### 3. Start the Development Server
Return to the **root directory** and launch the development servers:
```bash
cd ..
npm run dev
```
