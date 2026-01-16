# VocabMaster

A modern French vocabulary learning application with personal dictionaries, Kahoot-style quizzes, and mastery tracking.

## Features

- 🔐 **Secure Authentication**: Email/password authentication with NextAuth.js
- 📚 **Personal Dictionaries**: Create and manage multiple vocabulary collections
- 📝 **Word Management**: Add French words with translations, definitions, and personal notes
- 🎮 **Kahoot-Style Quizzes**: Interactive multiple-choice quizzes with immediate feedback
- ⭐ **Mastery Tracking**: Track your progress with a 1-5 star mastery system
- 📊 **Statistics Dashboard**: View your learning progress and statistics
- 📥 **Import/Export**: Import vocabulary from CSV/Excel files
- 🌙 **Dark Mode**: Beautiful dark mode support
- 📱 **Responsive Design**: Works perfectly on desktop and mobile

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js v5
- **Styling**: Vanilla CSS with CSS Modules
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Clone the repository or navigate to the project directory

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### First Time Setup

1. Register a new account
2. Create your first dictionary
3. Add some vocabulary words
4. Start a quiz to test your knowledge!

## Project Structure

```
VocabMaster/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/                   # Next.js app router pages
│   │   ├── (auth)/           # Authentication pages
│   │   ├── (app)/            # Protected app pages
│   │   └── api/              # API routes
│   ├── components/           # React components
│   │   ├── ui/              # Reusable UI components
│   │   └── layout/          # Layout components
│   ├── lib/                 # Utilities and helpers
│   └── styles/              # Global styles
└── public/                  # Static assets
```

## Usage

### Creating a Dictionary

1. Navigate to the Dictionaries page
2. Click "New Dictionary"
3. Enter a name and optional description
4. Start adding words!

### Adding Words

1. Open a dictionary
2. Click "Add Word"
3. Enter the French word and its translation/definition
4. Optionally add a personal note
5. Save

### Taking a Quiz

1. Go to the Quiz page
2. Select one or more dictionaries
3. Choose the number of questions
4. Answer the multiple-choice questions
5. Get immediate feedback and see your updated mastery levels

### Importing Vocabulary

1. Prepare a CSV or Excel file with columns: `mot_francais`, `traduction_ou_definition`
2. Open a dictionary
3. Click "Import"
4. Upload your file
5. Preview and confirm the import

## Database Schema

- **User**: Stores user accounts with hashed passwords
- **Dictionary**: User's vocabulary collections
- **Word**: Individual vocabulary entries with mastery tracking

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Generate Prisma client
npx prisma generate

# Push database schema changes
npx prisma db push
```

## License

MIT
