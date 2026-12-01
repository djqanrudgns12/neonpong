export interface UserData {
  quizCoins: number;
  quizPassTickets: number;
  quizHintTickets: number;
  wordCoins: number;
  wordPassTickets: number;
  wordReviveTickets: number;
}

export interface UserRepository {
  getUserData(): Promise<UserData>;
  addQuizCoins(amount: number): Promise<void>;
  spendQuizCoins(amount: number): Promise<boolean>;
  addQuizPassTicket(): Promise<void>;
  useQuizPassTicket(): Promise<boolean>;
  addQuizHintTicket(): Promise<void>;
  useQuizHintTicket(): Promise<boolean>;
  addWordCoins(amount: number): Promise<void>;
  spendWordCoins(amount: number): Promise<boolean>;
  addWordPassTicket(): Promise<void>;
  useWordPassTicket(): Promise<boolean>;
  addWordReviveTicket(): Promise<void>;
  useWordReviveTicket(): Promise<boolean>;
}
