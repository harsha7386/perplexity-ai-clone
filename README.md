# Perplexity AI Clone

A pixel-perfect clone of Perplexity AI's chat interface with functional streaming responses.

## Features

- **Landing Page**: Clean hero section with search functionality
- **Chat Interface**: Multi-turn conversations with streaming AI responses
- **Streaming API Integration**: Real-time response streaming with loading states
- **Responsive Design**: Optimized for all screen sizes
- **Smooth Animations**: Loading indicators, typing effects, and transitions

## Tech Stack

- **Next.js 14** (App Router)
- **TailwindCSS** for styling
- **TanStack Query** for state management
- **TypeScript** for type safety
- **Lucide React** for icons

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## API Integration

The app integrates with the streaming API endpoint:
- **URL**: `https://mock-askperplexity.piyushhhxyz.deno.net`
- **Method**: POST
- **Body**: `{"question": "your question here"}`

## Key Components

- `ChatInterface`: Main chat functionality with streaming
- `StreamingMessage`: Handles message display with typing effects
- `LoadingDots`: Animated loading indicator
- `QueryProvider`: TanStack Query setup

## Deployment

Deploy to Vercel:
```bash
npm run build
```

The app is optimized for production deployment on Vercel.