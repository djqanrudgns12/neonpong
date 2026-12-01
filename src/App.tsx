import { useGameSession } from './presentation/hooks/useGameSession';
import { MainScreen } from './presentation/screens/MainScreen';
import { GameScreen } from './presentation/screens/GameScreen';
import { ResultScreen } from './presentation/screens/ResultScreen';
import { GameSelectScreen } from './presentation/screens/GameSelectScreen';
import { WordMainScreen } from './presentation/screens/WordMainScreen';
import { WordGameScreen } from './presentation/screens/WordGameScreen';
import { useWordChainSession } from './presentation/hooks/useWordChainSession';
import { NeonPongApp } from './neon_pong/presentation/NeonPongApp';
import { APP_INFO } from './config/appInfo';
import { useState, useRef } from 'react';

function App() {
  const game = useGameSession();
  const wordGame = useWordChainSession();
  
  // Default to Neon Pong so user can play immediately!
  const [activeGame, setActiveGame] = useState<'neon_pong' | 'select' | 'quiz' | 'word'>('neon_pong');
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const toggleBgm = () => {
    if (audioRef.current) {
      if (isBgmPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsBgmPlaying(!isBgmPlaying);
    }
  };

  // If playing NEON PONG
  if (activeGame === 'neon_pong') {
    return (
      <div className="relative w-screen h-screen overflow-hidden bg-black">
        {/* Switcher button to other mini games */}
        <button
          onClick={() => setActiveGame('select')}
          className="fixed top-3 left-4 z-50 bg-black/60 hover:bg-gray-800 text-gray-400 hover:text-white px-3 py-1 rounded-xl font-mono text-[11px] border border-gray-700 transition cursor-pointer backdrop-blur-sm"
          title="다른 미니게임 메뉴로 이동"
        >
          🎮 다른 게임 목록
        </button>

        <NeonPongApp />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pink-50 p-4 md:p-8 font-sans relative">
      <audio ref={audioRef} loop src={`${import.meta.env.BASE_URL}bgm.mp3`} />
      
      {/* Return to Neon Pong button */}
      <button
        onClick={() => setActiveGame('neon_pong')}
        className="absolute top-4 left-4 md:top-8 md:left-8 bg-cyan-900 text-cyan-200 border border-cyan-500/50 px-4 py-2 rounded-2xl shadow-md text-sm font-mono font-bold z-50 hover:bg-cyan-800 transition cursor-pointer"
      >
        🏓 {APP_INFO.displayName}으로 돌아가기
      </button>

      {/* BGM 토글 버튼 */}
      <button 
        onClick={toggleBgm}
        className="absolute top-4 right-4 md:top-8 md:right-8 bg-white p-3 rounded-full shadow-md text-xl z-50 hover:bg-gray-50 transition"
      >
        {isBgmPlaying ? '🔊 BGM ON' : '🔇 BGM OFF'}
      </button>

      {activeGame === 'select' && (
        <div className="max-w-2xl mx-auto pt-16">
          <div className="mb-6 p-4 rounded-3xl bg-gradient-to-r from-cyan-900 to-blue-900 text-white border-2 border-cyan-400 shadow-xl flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-cyan-300 font-bold">NEON ARCADE • v{APP_INFO.version}</div>
              <h2 className="text-2xl font-black font-mono mt-1">🏓 {APP_INFO.displayName}</h2>
              <p className="text-xs text-gray-300 mt-1">초고속 Swept AABB 물리엔진과 네온 셰이더 탑재</p>
            </div>
            <button
              onClick={() => setActiveGame('neon_pong')}
              className="bg-cyan-400 hover:bg-cyan-300 text-black font-mono font-black px-5 py-2.5 rounded-2xl shadow-lg transition cursor-pointer text-sm"
            >
              플레이하기 ▶
            </button>
          </div>
          <GameSelectScreen onSelect={setActiveGame} />
        </div>
      )}

      {/* --- 동물 퀴즈 게임 로직 --- */}
      {activeGame === 'quiz' && (
        <>
          {!game.mode && !game.isGameOver && (
            <MainScreen 
              highScore={game.highScore} 
              userData={game.userData}
              onStart={game.startGame} 
              onBuyPass={game.buyPassTicket}
              onBuyHint={game.buyHintTicket}
            />
          )}

          {game.mode && !game.isGameOver && game.quizzes.length > 0 && (
            <GameScreen 
              key={game.currentIndex}
              quiz={game.quizzes[game.currentIndex]}
              currentIndex={game.currentIndex}
              totalQuizzes={game.quizzes.length}
              mode={game.mode}
              timeLeft={game.timeLeft}
              combo={game.combo}
              hintsLeft={game.hintsLeft}
              dogState={game.dogState}
              hintMessage={game.hintMessage}
              userData={game.userData}
              onSubmit={game.submitAnswer}
              onUseHint={game.useHint}
              onUsePass={game.usePassItem}
              onUseExtraHint={game.useExtraHintItem}
              onHome={() => {
                game.resetGame();
                setActiveGame('select');
              }}
            />
          )}

          {game.isGameOver && (
            <ResultScreen 
              score={game.score} 
              total={game.quizzes.length} 
              onRestart={() => {
                if (game.mode) {
                  game.startGame(game.mode);
                } else {
                  game.resetGame();
                }
              }} 
              onHome={() => {
                game.resetGame();
                setActiveGame('select');
              }} 
            />
          )}
        </>
      )}

      {/* --- 끝말잇기 게임 로직 --- */}
      {activeGame === 'word' && (
        <>
          {!wordGame.mode && !wordGame.isGameOver && (
            <WordMainScreen 
              userData={wordGame.userData}
              onStart={wordGame.startGame}
              onBuyPass={wordGame.buyWordPassTicket}
              onBuyRevive={wordGame.buyWordReviveTicket}
            />
          )}

          {wordGame.mode && !wordGame.isGameOver && (
            <WordGameScreen 
              mode={wordGame.mode}
              messages={wordGame.messages}
              userLives={wordGame.userLives}
              aiLives={wordGame.aiLives}
              turn={wordGame.turn}
              userData={wordGame.userData}
              onSubmit={wordGame.submitWord}
              onUsePass={wordGame.usePassItem}
              onUseRevive={wordGame.useReviveItem}
              onGiveUp={wordGame.giveUp}
              onHome={() => {
                wordGame.resetGame();
                setActiveGame('select');
              }}
            />
          )}

          {wordGame.isGameOver && (
            <div className="flex flex-col items-center justify-center p-8 bg-white rounded-3xl shadow-xl max-w-md mx-auto text-center border-4 border-yellow-300">
              <h2 className="text-3xl font-black text-gray-800 mb-4">
                {wordGame.gameResult === 'win' ? '🎉 끝말잇기 승리!' : '😢 패배했습니다'}
              </h2>
              <div className="flex gap-4 w-full mt-4">
                <button 
                  onClick={() => wordGame.startGame(wordGame.mode || 'beginner')}
                  className="flex-1 bg-yellow-400 hover:bg-yellow-500 font-bold py-3 rounded-2xl shadow transition cursor-pointer"
                >
                  다시하기
                </button>
                <button 
                  onClick={() => {
                    wordGame.resetGame();
                    setActiveGame('select');
                  }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 font-bold py-3 rounded-2xl transition cursor-pointer"
                >
                  게임 목록
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
