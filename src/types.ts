export interface ExampleExample {
  sentence: string;
  analysis: string;
}

export interface LinguisticRule {
  rule: string;
  explanation: string;
  examples: ExampleExample[];
}

export interface VocabularyWord {
  word: string;
  meaning: string;
  context: string;
  antonym?: string;
  plural?: string;
}

export interface BeautyPoint {
  phrase: string;
  type: string;
  explanation: string;
}

export interface MCQQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface AnalysisResult {
  summary: string;
  linguisticRules: LinguisticRule[];
  vocabulary: VocabularyWord[];
  beautyPoints: BeautyPoint[];
  exercises: MCQQuestion[];
}

export interface FileData {
  name: string;
  size: number;
  type: string;
  base64?: string;
}
