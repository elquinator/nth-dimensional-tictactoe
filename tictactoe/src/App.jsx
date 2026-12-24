import './App.css';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import _ from "lodash";
import { BoardTree, evaluateMovesOnBoardTree, getAvailableMoves } from './util';
import { PLAYERS, HOSTURL } from './constants';
import { EndGameScreen, GameActiveScreen, RuleSelectionScreen, TitleScreen, WaitingForPlayerScreen } from './GameStatusScreens';
import { AnalysisMode } from './AnalysisMode';

const DEFAULT_DIM = 1;
const INITIALGAMESTATE = {
  moveList: [],
  boardTree: new BoardTree(null,DEFAULT_DIM,0,0),
  winDepth: 0,
  gameStarted: false,
  gameEnded: false,
  gameWinner: '',
  username: 'unnamedLoser',
  gameId: '',
  playerIdentifier: '-',
  botDifficulty: 'medium',
  playerNames: [],
  gameDimension: DEFAULT_DIM,
  spectatorStatus: false,
  gamemodeSelected: '',
  isGameCreated: false,
  isUndoEnabled: false,
  analysisModeToken: '',
  analysisMode: false,
  botPlayingAs: 'X',
  botRoundAllotment: 6000
}

export const StateContext = createContext({
  gameState: INITIALGAMESTATE
})

let pauseFetches = false

export function Game() {
  const { gameState, setStateVariable, pathUrl, currentPlayer, updateBoardTree } = useContext(StateContext);
  
  useEffect(() => {
    const moveInterval = setInterval(async () => {
      if (pauseFetches) {
        return;
      }
      //set necessary info for game after start
      if (gameState.username !== '' && gameState.gameId !== '') {
        const response = await fetch(pathUrl, { method: "GET" });
        const jsonResponse = await response.json();
        const respMoveList = jsonResponse.moveList;
        if (!gameState.gameStarted) {
          const newBoardTree = _.cloneDeep(new BoardTree(null, jsonResponse.gameDimension, 0, 0));
          setStateVariable("playerNames", [jsonResponse.playerX, jsonResponse.playerO]);
          setStateVariable("gameStarted", jsonResponse.gameStarted);
          setStateVariable("gameDimension", jsonResponse.gameDimension);
          setStateVariable("boardTree", newBoardTree);
          updateBoardTree(respMoveList, newBoardTree);
        }
        else if (jsonResponse.playerWhoRequestedUndo === gameState.playerNames[gameState.playerIdentifier === 'X' ? 1 : 0]) {
          pauseFetches = true;
          const undoConfirm = window.confirm(`${jsonResponse.playerWhoRequestedUndo} has requested an undo. Would you like to accept it?`)
          await fetch(pathUrl, {
            method: "PUT",
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              action: 'undoMove',
              playerWhoRequestedUndo: undoConfirm ? `${gameState.playerNames[gameState.playerIdentifier === 'X' ? 0 : 1]}` : ''
            })
          })
          pauseFetches = false;
        }
        else if (respMoveList.length !== gameState.moveList.length) {
          console.log("cheacking move lists")
          console.log(gameState.moveList)
          console.log(respMoveList)
          updateBoardTree(respMoveList, gameState.boardTree);
        }
      }
    }, 1000);
    return () => {
      clearInterval(moveInterval);
    }
  }, [gameState.gameStarted, gameState.moveList, gameState.username, gameState.gameId, pauseFetches]);


  const handleMove = useCallback((treeNode, row, column) => {
    // if our turn (x on even, o on odd)
    if (gameState.playerIdentifier === currentPlayer) {
        handleMoveImpl(treeNode, row, column);
    } else {
        //alert("it's not your turn")
        return;
    }
  });

  const handleMoveImpl = useCallback(async (treeNode, row, column) => {
    //treeNode is always the parent board of the move played, not the move itself
    if (treeNode.children[row][column].wonBy !== '') {
      //alert("brotjer its takenm do you have eyeys");
      return;
    }
    if (!treeNode.isActive) {
      //alert("brotjer look at the previous move, do you even know the rulse");
      return;
    }
    //valid move
    //treeNode.children[row][column].wonBy = currentPlayer;
    const newMove = treeNode.getFullRoute([row, column]);
    const newMoveList = [...gameState.moveList, newMove];
    updateBoardTree(newMoveList, gameState.boardTree);
    const response = await fetch(pathUrl, {
      method: "PUT",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'move',
        move: treeNode.getFullRoute([row, column]),
      })
    })
    const jsonResponse = await response.json();
    console.log(jsonResponse);
    if (jsonResponse.error) {
      // move is invalid server side
      console.log("player cheated")

      // undo move
      newMoveList.pop()
      updateBoardTree(newMoveList, gameState.boardTree);
      alert("cheating is not acceptable.")
      return;
    }
  },[currentPlayer, gameState.boardTree, PLAYERS, gameState.moveList, gameState.gameId]);

  return (
    <div className="App" style={{ position: "relative", fontFamily: "monospace" }}>
      <>
        {gameState.analysisMode && <AnalysisMode/>}

        {gameState.gameEnded && (<EndGameScreen/>)}
        {!gameState.gameStarted && (gameState.gamemodeSelected === '') && !gameState.isGameCreated && !gameState.analysisMode && (<TitleScreen />)}
        {!gameState.gameStarted && (gameState.gamemodeSelected !== '') && !gameState.isGameCreated && (<RuleSelectionScreen/>)}
        {!gameState.gameStarted && (gameState.gamemodeSelected !== '') && gameState.isGameCreated && (<WaitingForPlayerScreen/>)}
        {gameState.gameStarted && (<GameActiveScreen handleMove={handleMove} />)}
      </>
    </div>
  );
}

export function StateProvider({ children }) {
  const [gameState, setGameState] = useState(INITIALGAMESTATE);
  const resetGameState = () => {
    setGameState(INITIALGAMESTATE);
  };
  const setStateVariable = (key, value) => {
    setGameState(untouched => ({
      ...untouched,
      [key]: value
    }));
  };
  const pathUrl = useMemo(() => {
    return HOSTURL + '/' + gameState.gameId
  }, [gameState.gameId]);
  const currentPlayer = useMemo(() => {
    return (PLAYERS[gameState.moveList.length%2])
  }, [gameState.moveList])
  // ill be real i have no idea what is going on atp
  // please help
  const updateBoardTree = useCallback((respMoveList, boardTree) => {
    if (gameState.moveList.length > respMoveList.length) {
      console.log("resetting move list")
      const wipedTree = new BoardTree(null, gameState.gameDimension, 0, 0);
      gameState.boardTree = evaluateMovesOnBoardTree([], respMoveList, wipedTree);
    }
    else {
      gameState.boardTree = evaluateMovesOnBoardTree(gameState.moveList, respMoveList, gameState.boardTree);
    }
    if (gameState.boardTree.wonBy !== '' || getAvailableMoves(gameState.boardTree).length === 0) {
      setStateVariable("gameEnded", true);
      setStateVariable("gameWinner", gameState.boardTree.wonBy !== '' ? gameState.boardTree.wonBy : '-');
    }
    console.log('stti222222ng movelist')
    setStateVariable("moveList", respMoveList);
    setStateVariable("boardTree", _.cloneDeep(gameState.boardTree));
    return 0;
  }, [gameState.moveList])

  return (
    <StateContext.Provider value={{
      gameState, setStateVariable, resetGameState, pathUrl, currentPlayer, updateBoardTree
    }}>
      {children}
    </StateContext.Provider>
  );
}

export default function App() {
  return (
    <StateProvider>
      <Game/>
    </StateProvider>
  )
}
