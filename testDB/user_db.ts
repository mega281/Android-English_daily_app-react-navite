import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    avatar: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const User = model('User', userSchema);








import { Schema, model } from 'mongoose';

const vocabularyProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    isLearned: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Vocabulary',
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const VocabularyProgress = model(
  'VocabularyProgress',
  vocabularyProgressSchema,
);





import { Schema, model } from 'mongoose';

const grammarProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    isLearned: [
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

export const GrammarProgress = model(
  'GrammarProgress',
  grammarProgressSchema,
);






import { Schema, model } from 'mongoose';

const sentenceProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    isLearned: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Sentence',
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const SentenceProgress = model(
  'SentenceProgress',
  sentenceProgressSchema,
);













import mongoose, { Schema, Document } from 'mongoose';

export interface IListeningProgress extends Document {
  userId: mongoose.Types.ObjectId;
  listeningId: mongoose.Types.ObjectId;
  score: number;

  results: {
    questionIndex: number;
    answer: string;
    isCorrect: boolean;
  }[];
}

const listeningProgressSchema =
  new Schema<IListeningProgress>(
    {
      userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },

      listeningId: {
        type: Schema.Types.ObjectId,
        ref: 'Listening',
        required: true,
      },

      score: {
        type: Number,
        required: true,
      },

      results: [
        {
          questionIndex: {
            type: Number,
            required: true,
          },

          // Lưu TEXT của option người dùng đã chọn — không phụ thuộc
          // thứ tự options (options có thể bị đảo thứ tự sau này).
          answer: {
            type: String,
            required: true,
            trim: true,
          },

          isCorrect: {
            type: Boolean,
            required: true,
          },
        },
      ],
    },
    {
      timestamps: true,
    },
  );

export const ListeningProgress =
  mongoose.model(
    'ListeningProgress',
    listeningProgressSchema,
  );













import mongoose, { Schema, Document } from 'mongoose';

export interface ISpeakingProgress extends Document {
  userId: mongoose.Types.ObjectId;
  speakingId: mongoose.Types.ObjectId;

  score: {
    average: number;
    pronunciation: number;
    grammar: number;
    fluency: number;
    vocabulary: number;
  };

  createdAt: Date;
  updatedAt: Date;
}

const speakingProgressSchema = new Schema<ISpeakingProgress>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    speakingId: {
      type: Schema.Types.ObjectId,
      ref: 'Speaking',
      required: true,
    },

    score: {
      average: {
        type: Number,
        required: true,
      },

      pronunciation: {
        type: Number,
        required: true,
      },

      grammar: {
        type: Number,
        required: true,
      },

      fluency: {
        type: Number,
        required: true,
      },

      vocabulary: {
        type: Number,
        required: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

export const SpeakingProgress = mongoose.model(
  'SpeakingProgress',
  speakingProgressSchema,
);