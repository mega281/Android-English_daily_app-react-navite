import { Schema, model } from 'mongoose';

const vocabularySchema = new Schema(
  {
    word: {
      type: String,
      required: true,
      trim: true,
    },

    meaning: {
      type: String,
      required: true,
      trim: true,
    },

    pronunciation: {
      type: String,
      trim: true,
    },

    audioUrl: {
      type: String,
      default: null,
    },

    partOfSpeech: {
      type: String,
      trim: true,
    },

    synonyms: [
      {
        type: String,
        trim: true,
      },
    ],

    wordForms: [
      {
        word: {
          type: String,
          required: true,
          trim: true,
        },

        partOfSpeech: {
          type: String,
          required: true,
          trim: true,
        },

        meaning: {
          type: String,
          trim: true,
        },
      },
    ],

    examples: [
      {
        type: String,
        trim: true,
      },
    ],

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },

    groups: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const Vocabulary = model(
  'Vocabulary',
  vocabularySchema,
);




////////////////////////////////////////////////////////////////////////////////////
import { Schema, model } from 'mongoose';

const grammarSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },

    explanation: {
      type: String,
      required: true,
      trim: true,
    },

    structure: {
      type: String,
      required: true,
      trim: true,
    },

    examples: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const Grammar = model('Grammar', grammarSchema);




////////////////////////////////////////////////////////////////////////////////////

import { Schema, model } from 'mongoose';

const sentenceSchema = new Schema(
  {
    sentence: {
      type: String,
      required: true,
      trim: true,
    },

    meaning: {
      type: String,
      required: true,
      trim: true,
    },

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },

    vocabularyIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Vocabulary',
      },
    ],

    grammarIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Grammar',
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const Sentence = model(
  'Sentence',
  sentenceSchema,
);




////////////////////////////////////////////////////////////////////////////////////
import { Schema, model } from 'mongoose';

const listeningSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },

    audioUrl: {
      type: String,
      default: null,
    },

    script: [
      {
        text: {
          type: String,
          required: true,
          trim: true,
        },

        // null = dùng voice mặc định của thiết bị (Expo Speech).
        voiceId: {
          type: Schema.Types.ObjectId,
          ref: 'TTSVoice',
          default: null,
        },
      },
    ],

    questions: [
      {
        question: {
          type: String,
          required: true,
          trim: true,
        },

        options: [
          {
            type: String,
            trim: true,
          },
        ],

        answer: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const Listening = model('Listening', listeningSchema);





import { Schema, model } from 'mongoose';

const ttsVoiceSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    language: {
      type: String,
      required: true,
    },

    gender: {
      type: String,
      enum: ['male', 'female'],
      required: true,
    },

    expoVoiceIdentifier: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

export const TTSVoice = model('TTSVoice', ttsVoiceSchema);





////////////////////////////////////////////////////////////////////////////////////

import { Schema, model } from 'mongoose';

const speakingSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    prompt: {
      type: String,
      required: true,
      trim: true,
    },

    hint: {
      type: String,
      trim: true,
    },

    vocabularyHint: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Vocabulary',
      },
    ],

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Speaking = model(
  'Speaking',
  speakingSchema,
);