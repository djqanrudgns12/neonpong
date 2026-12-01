import type { UserRepository, UserData } from '../domain/repositories/UserRepository';

const USER_DATA_KEY = 'trivia_user_data';

const defaultUserData: UserData = {
  quizCoins: 0,
  quizPassTickets: 0,
  quizHintTickets: 0,
  wordCoins: 0,
  wordPassTickets: 0,
  wordReviveTickets: 0,
};

export class LocalUserRepository implements UserRepository {
  async getUserData(): Promise<UserData> {
    try {
      const data = localStorage.getItem(USER_DATA_KEY);
      return data ? { ...defaultUserData, ...JSON.parse(data) } : { ...defaultUserData };
    } catch {
      return { ...defaultUserData };
    }
  }

  private async saveUserData(data: UserData): Promise<void> {
    try {
      localStorage.setItem(USER_DATA_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save quiz/word local cache:', e);
    }
  }

  async addQuizCoins(amount: number): Promise<void> {
    const data = await this.getUserData();
    data.quizCoins += amount;
    await this.saveUserData(data);
  }

  async spendQuizCoins(amount: number): Promise<boolean> {
    const data = await this.getUserData();
    if (data.quizCoins >= amount) {
      data.quizCoins -= amount;
      await this.saveUserData(data);
      return true;
    }
    return false;
  }

  async addQuizPassTicket(): Promise<void> {
    const data = await this.getUserData();
    data.quizPassTickets += 1;
    await this.saveUserData(data);
  }

  async useQuizPassTicket(): Promise<boolean> {
    const data = await this.getUserData();
    if (data.quizPassTickets > 0) {
      data.quizPassTickets -= 1;
      await this.saveUserData(data);
      return true;
    }
    return false;
  }

  async addQuizHintTicket(): Promise<void> {
    const data = await this.getUserData();
    data.quizHintTickets += 1;
    await this.saveUserData(data);
  }

  async useQuizHintTicket(): Promise<boolean> {
    const data = await this.getUserData();
    if (data.quizHintTickets > 0) {
      data.quizHintTickets -= 1;
      await this.saveUserData(data);
      return true;
    }
    return false;
  }

  async addWordCoins(amount: number): Promise<void> {
    const data = await this.getUserData();
    data.wordCoins += amount;
    await this.saveUserData(data);
  }

  async spendWordCoins(amount: number): Promise<boolean> {
    const data = await this.getUserData();
    if (data.wordCoins >= amount) {
      data.wordCoins -= amount;
      await this.saveUserData(data);
      return true;
    }
    return false;
  }

  async addWordPassTicket(): Promise<void> {
    const data = await this.getUserData();
    data.wordPassTickets += 1;
    await this.saveUserData(data);
  }

  async useWordPassTicket(): Promise<boolean> {
    const data = await this.getUserData();
    if (data.wordPassTickets > 0) {
      data.wordPassTickets -= 1;
      await this.saveUserData(data);
      return true;
    }
    return false;
  }

  async addWordReviveTicket(): Promise<void> {
    const data = await this.getUserData();
    data.wordReviveTickets += 1;
    await this.saveUserData(data);
  }

  async useWordReviveTicket(): Promise<boolean> {
    const data = await this.getUserData();
    if (data.wordReviveTickets > 0) {
      data.wordReviveTickets -= 1;
      await this.saveUserData(data);
      return true;
    }
    return false;
  }
}
