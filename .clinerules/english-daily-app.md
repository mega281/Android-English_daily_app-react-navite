# English Daily — Cline Development Rules

## 1. Project Goal

English Daily is a mobile English-learning application built with:

- Frontend: React Native + Expo + Expo Router
- Backend: Node.js
- API: REST API
- Database: MySQL through the Node.js backend (`mysql2`); Redis caches shared content reads
- Authentication: Google OAuth
- TypeScript

The application focuses on:

- Vocabulary
- Grammar
- Sentences
- Listening
- Speaking
- User progress

The project should prioritize:

1. Simple architecture
2. Clear separation of responsibilities
3. Maintainable code
4. Type safety
5. Reusable components
6. Database normalization
7. Avoiding unnecessary complexity

---

# 2. IMPORTANT: Existing Decisions Are Final

Before modifying code, inspect the existing project structure and code.

Do NOT redesign or replace an existing architecture unless explicitly requested.

If a design decision has already been established in this rule, follow it instead of introducing another approach.

Do NOT create additional models, collections, fields, services, abstractions, or libraries unless they are actually necessary.

Prefer the simplest implementation that satisfies the requirement.

---

# 3. Database Architecture

The database is divided into two major areas:

## Content

Content describes learning materials only.

Content models:

- Vocabulary
- Grammar
- Sentence
- Listening
- Speaking
- TTSVoice

## User

User-related models contain user information and learning progress.

User models:

- User
- VocabularyProgress
- GrammarProgress
- SentenceProgress
- ListeningProgress
- SpeakingProgress

### Critical rule

Learning content MUST NOT contain user-specific progress.

For example:

DO NOT do this:

```ts
Vocabulary {
  word: string;
  meaning: string;
  progress: {
    isLearned: boolean;
  };
}
```

Progress belongs to the user.

Correct approach:

```text
Vocabulary
    ↓
content only

VocabularyProgress
    ↓
user-specific learning state
```

---

# 4. User and Progress Relationship

Progress models are associated with User using `userId`.

Content-specific progress models reference their corresponding content using the content ID.

Conceptually:

```text
User
 │
 ├── VocabularyProgress
 │       └── vocabularyId
 │
 ├── GrammarProgress
 │       └── grammarId
 │
 ├── SentenceProgress
 │       └── sentenceId
 │
 ├── ListeningProgress
 │       └── listeningId
 │
 └── SpeakingProgress
```

Use MySQL string IDs returned by the REST API.

Do not duplicate the complete content object inside progress documents.

---

# 5. User Model

There is currently only one authentication method:

```text
Google
```

Do not add:

- password authentication
- email/password login
- Facebook login
- Apple login
- other authentication providers

unless explicitly requested.

User information belongs in the `User` collection.

Authentication tokens/session-related implementation should NOT be mixed into learning-content models.

---

# 6. Vocabulary

Vocabulary stores learning content only.

Vocabulary may contain information such as:

- word
- pronunciation
- meaning
- part of speech
- examples
- related learning information

Vocabulary MUST NOT contain:

- userId
- isLearned
- learning progress
- personal statistics
- user-specific timestamps

User vocabulary progress belongs to:

```text
VocabularyProgress
```

The user identifies learned vocabulary by storing vocabulary IDs.

Conceptually:

```text
VocabularyProgress

{
  userId,
  isLearned: [
    vocabularyId1,
    vocabularyId2,
    vocabularyId3
  ]
}
```

Do not store the vocabulary text instead of its ID.

Use IDs as the relationship between user progress and vocabulary content.

---

# 7. Grammar

Grammar stores learning content only.

Grammar should describe:

- grammar structure
- explanation
- usage
- examples
- relevant learning information

Grammar MUST NOT contain user-specific progress.

User progress belongs to:

```text
GrammarProgress
```

The progress system should reference Grammar using its ID.

---

# 8. Sentence

Sentence is learning content.

A Sentence may be associated with:

- Vocabulary
- Grammar

Therefore Sentence should reference existing content using IDs.

Conceptually:

```text
Sentence
 ├── vocabularyIds[]
 └── grammarIds[]
```

Do not duplicate complete Vocabulary or Grammar documents inside Sentence unless there is a strong technical reason.

Prefer references.

---

# 9. Listening

Listening is learning content.

A Listening item may contain:

- listening ID
- title
- script
- questions
- answers/options
- audio information

Listening supports two audio approaches:

## 9.1 Existing audio

If an audio file exists, use the audio file.

## 9.2 TTS fallback

If there is no audio file, use TTS to read the script.

TTS voices are managed separately.

The Listening content should reference the TTS voice using its ID.

Do NOT duplicate voice configuration inside every Listening document.

---

# 10. TTSVoice

TTS voices are stored separately because they are reusable.

Conceptually:

```text
TTSVoice
 ├── name
 ├── language
 └── other required voice information
```

Listening references a voice by ID.

For example:

```text
Listening
 └── script segments
       ├── text
       └── voiceId
```

This is especially important for dialogues.

If a Listening script contains multiple speakers:

```text
Speaker 1 → voiceId A
Speaker 2 → voiceId B
Speaker 3 → voiceId C
```

Different voices should be used to make conversations easier to distinguish.

Do NOT create a new voice document for every Listening exercise.

Reuse existing TTSVoice documents.

---

# 11. Speaking

Speaking contains speaking-learning content.

A Speaking item may contain:

- title
- prompt
- hint
- vocabulary hint

The vocabulary hint should reference Vocabulary using IDs when appropriate.

Speaking MUST NOT store user recordings.

Recordings are temporary/user-side data unless explicitly requested otherwise.

---

# 12. SpeakingProgress

SpeakingProgress stores only the user's speaking performance.

It should NOT store:

- audio recording
- recording URI
- recording file
- complete speaking prompt
- duplicated Vocabulary
- duplicated Grammar

SpeakingProgress should contain:

```text
userId
speakingId
score
```

The score consists of:

```text
average
pronunciation
grammar
fluency
vocabulary
```

Conceptually:

```text
SpeakingProgress
 ├── userId
 ├── speakingId
 └── score
      ├── average
      ├── pronunciation
      ├── grammar
      ├── fluency
      └── vocabulary
```

Keep this model simple.

---

# 13. ListeningProgress

ListeningProgress stores the user's result for a Listening exercise.

It should contain:

```text
userId
listeningId
score
results[]
```

Each result should identify:

```text
questionIndex
answer
isCorrect
```

Conceptually:

```text
ListeningProgress
 ├── userId
 ├── listeningId
 ├── score
 └── results[]
      ├── questionIndex
      ├── answer
      └── isCorrect
```

Do NOT store:

- audio
- script
- question text
- complete Listening document

Those belong to Listening.

---

# 14. Frontend Architecture

Frontend uses:

```text
React Native
Expo
Expo Router
TypeScript
```

Use Expo Router for navigation.

Before adding a route:

1. Inspect the existing `app/` structure.
2. Follow the existing route convention.
3. Do not create duplicate navigation systems.
4. Do not introduce React Navigation manually unless explicitly required.

Use typed routes where possible.

If TypeScript reports a route type error, fix the typing instead of using:

```ts
as any
```

unless there is a strong documented reason.

---

# 15. Existing UI Design System

The application uses the Calm Learning design system.

Primary colors:

```text
primary: #2F7D78
secondary: #5E8C83
background: #F7F8F6
surface: #FFFFFF
text: #202624
textSecondary: #66706D
error: #C75C5C
success: #4F8A68
```

Use the existing theme constants instead of hard-coding colors inside components.

Use the existing:

```text
colors
spacing
radius
typography
```

Do not create another theme system.

---

# 16. Components

Before creating a new component:

1. Check whether an existing reusable component already solves the problem.
2. Reuse it if possible.
3. Only create a new component when it has a clear reusable responsibility.

Avoid creating abstractions for one-time UI unless necessary.

Prefer simple components over excessive component decomposition.

---

# 17. State Management

Do not introduce global state management libraries unless explicitly requested.

For local screen state, prefer:

```ts
useState
useMemo
useCallback
```

For shared state, first evaluate whether React Context is actually necessary.

Do not create Context merely to avoid passing one or two props.

User progress is ultimately expected to come from the backend/database after authentication is implemented.

Do not build unnecessary local persistence for progress if the backend architecture already handles it.

---

# 18. Backend Architecture

Backend should follow a clear separation:

```text
routes
   ↓
controllers
   ↓
services
   ↓
models
```

Responsibilities:

### Routes

Define API endpoints.

### Controllers

Handle HTTP request/response.

### Services

Contain business logic.

### Models

Own parameterized MySQL queries. Do not use Mongoose.

Do not put large business logic directly inside routes.

Do not put HTTP request/response logic inside models.

---

# 19. API Design

Use REST APIs consistently.

Prefer resource-based endpoints.

Examples:

```text
GET    /api/vocabulary
GET    /api/vocabulary/:id

GET    /api/grammar
GET    /api/grammar/:id

GET    /api/sentences
GET    /api/sentences/:id

GET    /api/listening
GET    /api/listening/:id

GET    /api/speaking
GET    /api/speaking/:id
```

User progress should be associated with the authenticated user.

Do not allow the client to arbitrarily submit another user's `userId`.

The authenticated user's identity should come from the authentication system.

---

# 20. Security

Never trust user-provided:

```text
userId
role
authentication state
```

for protected operations.

Use authentication middleware.

The backend should determine the current user from the authenticated token/session.

Do not expose sensitive authentication information to the frontend unnecessarily.

Never commit:

```text
.env
API keys
Google client secrets
JWT secrets
database passwords
private credentials
```

---

# 21. Error Handling

Handle expected errors explicitly.

Examples:

- missing resource
- invalid ID
- unauthorized request
- forbidden request
- validation error
- database error

Do not silently swallow errors.

Avoid empty:

```ts
catch {}
```

unless the behavior is intentionally documented.

Return consistent API error responses.

---

# 22. TypeScript Rules

The project uses TypeScript.

Avoid:

```ts
any
```

when a proper type can be created.

Prefer:

```ts
type
interface
generics
union types
```

Use strict typing for:

- API responses
- route parameters
- model fields
- component props
- function parameters
- state

When TypeScript reports an error, understand the reason before suppressing it.

Do not use:

```ts
// @ts-ignore
```

as a quick fix.

---

# 23. React Native / Expo Rules

The app must work on a real mobile device through Expo Go when the feature is supported by Expo Go.

When implementing native functionality such as:

- microphone
- audio recording
- audio playback
- speech
- permissions

consider mobile behavior, not only web behavior.

A feature working in the browser does NOT automatically mean it works on a physical device.

After changing native-related code, test on the actual phone.

---

# 24. Audio Rules

For audio recording:

1. Request microphone permission.
2. Configure audio mode correctly.
3. Start recording.
4. Stop recording.
5. Restore audio mode.
6. Store the temporary recording URI only when needed by the current screen.
7. Release/stop playback when leaving the screen.

Do not store temporary recording state in learning-content models.

For TTS:

- Use Expo Speech where appropriate.
- Use the configured TTSVoice information.
- Support different voices for different speakers when the Listening content is a dialogue.

---

# 25. Navigation Rules

Before changing navigation:

1. Inspect the route tree.
2. Identify the exact route.
3. Check existing typed route definitions.
4. Use Expo Router consistently.

Do not blindly change navigation code because a route appears not to work.

First determine whether the issue is:

- route definition
- route path
- typed route
- Expo cache
- Expo Go
- device connection
- native feature limitation

---

# 26. Development Workflow

For every non-trivial task:

### Step 1 — Understand

Inspect relevant files first.

### Step 2 — Plan

Identify:

- files that need modification
- existing architecture
- dependencies
- possible side effects

### Step 3 — Implement

Make the smallest change that solves the requirement.

### Step 4 — Validate

Run appropriate checks.

At minimum, for TypeScript changes:

```bash
npx tsc --noEmit
```

Also check the relevant screen/function manually when possible.

### Step 5 — Report

After implementation, briefly report:

```text
Changed:
- ...

Validated:
- ...

Potential issue:
- ...
```

Do not claim that something was tested if it was not actually tested.

---

# 27. Before Modifying a File

Before editing an existing file:

- Read the relevant code.
- Understand its role.
- Check imports.
- Check related components/models.
- Check whether another file depends on the behavior.

Do not replace an entire file unnecessarily.

Preserve existing working behavior unless the task explicitly requires changing it.

---

# 28. Minimal Change Principle

When solving a problem:

DO:

```text
smallest correct change
```

DO NOT:

```text
rewrite the entire project
```

unless explicitly requested.

Avoid unnecessary:

- libraries
- abstractions
- Contexts
- hooks
- services
- models
- database collections
- dependencies

Every new abstraction must have a clear reason.

---

# 29. Data Ownership Rule

Always ask:

> "Who owns this data?"

If the answer is:

### Learning content

Put it in:

```text
Vocabulary
Grammar
Sentence
Listening
Speaking
TTSVoice
```

### User information

Put it in:

```text
User
```

### User learning progress

Put it in:

```text
VocabularyProgress
GrammarProgress
SentenceProgress
ListeningProgress
SpeakingProgress
```

Never mix these responsibilities.

---

# 30. Do Not Invent Requirements

If the task is ambiguous:

1. Inspect existing code and architecture.
2. Infer only what is strongly supported.
3. If the ambiguity affects architecture, stop and ask for clarification.

Do NOT invent:

- database fields
- API endpoints
- authentication methods
- collections
- business rules
- scoring systems

without justification.

---

# 31. Preserve Confirmed Decisions

The following decisions are confirmed:

```text
Authentication:
Google only

Content:
Vocabulary
Grammar
Sentence
Listening
Speaking
TTSVoice

User:
User

Progress:
VocabularyProgress
GrammarProgress
SentenceProgress
ListeningProgress
SpeakingProgress
```

Confirmed relationships:

```text
Sentence → Vocabulary
Sentence → Grammar

Listening → TTSVoice

Speaking → Vocabulary

VocabularyProgress → User + Vocabulary IDs
GrammarProgress → User + Grammar IDs
SentenceProgress → User + Sentence IDs

ListeningProgress → User + Listening

SpeakingProgress → User + Speaking
```

Do not change these relationships unless explicitly requested.

---

# 32. Priority Order

When making implementation decisions, prioritize in this order:

1. Correctness
2. Existing architecture
3. Simplicity
4. Type safety
5. Maintainability
6. Performance
7. Additional abstraction

Do not sacrifice simplicity for premature optimization.

---

# 33. Final Rule

Before writing code, think:

```text
What already exists?
What decision has already been made?
What is the smallest correct change?
Where does this data belong?
Will this change affect another feature?
How will I verify that it works?
```

The goal is not to generate the most code.

The goal is to make the **smallest correct change that fits the existing English Daily architecture.**