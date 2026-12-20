import { StateContext } from "./App"
import { useCallback, useContext, useState } from "react";
import Board from "./Board";
import { GetDimension } from "./GameStatusScreens";
import _ from "lodash"
import { HOSTURL } from "./constants";
import { evaluateMoveOnBoardTree } from "./util";

function TokenSelector() {
    const { gameState, setStateVariable } = useContext(StateContext);
    const handleButtonChange = (event) => {
        if (event.target.name === "player") {
            setStateVariable("analysisModeToken", (event.target.value));
        }
        else {
            setStateVariable("botPlayingAs", event.target.value);
        }
    }
    const buttonStyle = {
        height: '10px',
        width: '10px'
    }
    const labelStyle = {
        fontSize: '15px',
        marginLeft: '20px'
    }
    return (
        <div>
            <p>choose your symbol</p>
            <label style={labelStyle}>
                <input 
                    type="radio" 
                    name="player" 
                    value="X" 
                    checked={gameState.analysisModeToken === 'X'} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> X
            </label>
            <label style={labelStyle}>
                <input 
                    type="radio"
                    name="player"
                    value="O"
                    checked={gameState.analysisModeToken === 'O'}
                    onChange={handleButtonChange}
                    style={buttonStyle}     
                /> O
            </label>
            <label style={labelStyle}>
                <input 
                    type="radio" 
                    name="player" 
                    value="" 
                    checked={gameState.analysisModeToken === ''} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> blank
            </label>
            <p>choose bot's symbol</p>
            <label style={labelStyle}>
                <input 
                    type="radio" 
                    name="bot" 
                    value="X" 
                    checked={gameState.botPlayingAs === 'X'} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> X
            </label>
            <label style={labelStyle}>
                <input 
                    type="radio"
                    name="bot"
                    value="O"
                    checked={gameState.botPlayingAs === 'O'}
                    onChange={handleButtonChange}
                    style={buttonStyle}     
                /> O
            </label>
        </div>
    )
}

function boardToObject(board) {
  const obj = {
    depth: board.depth,
    row: board.row,
    column: board.column,
    wonBy: board.wonBy,
    isActive: board.isActive,
    children: board.depth === 0 ? 0 : []
  }
  if (board.children === 0) {
    return obj;
  }
  else {
    for (let row = 0; row < 3; row++) {
      const rowChildren = [];
      rowChildren.length = 0;
      for (let column = 0; column < 3; column++) {
        rowChildren.push(boardToObject(board.children[row][column]));
      }
      obj.children.push(rowChildren)
    }
    return obj;
  }
}

export function AnalysisMode() {
    const { gameState, setStateVariable } = useContext(StateContext);
    const [scores, setScores] = useState({});

    const updateBoardTree = useCallback((analysisModeToken, move, boardTree) => {
        gameState.boardTree = evaluateMoveOnBoardTree(analysisModeToken, move, boardTree);
        setStateVariable("boardTree", _.cloneDeep(boardTree));
        return 0;
    }, [])

    const handleMove = useCallback((treeNode, row, column) => {
        const newMove = treeNode.getFullRoute([row, column]);
//        const newMoveList = [...gameState.moveList, newMove];
//        setStateVariable("moveList",newMoveList);
        updateBoardTree(gameState.analysisModeToken, newMove, gameState.boardTree);
    }, [gameState.boardTree, gameState.analysisModeToken]);

    const analyzePosition = useCallback(async () => {
        const response = await fetch(`${HOSTURL}/analyze`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                board: boardToObject(gameState.boardTree),
                botPlayingAs: gameState.botPlayingAs
            })
        })
        const jsonResponse = await response.json()
        setScores(jsonResponse.moveWL) //.moveScores or moveWL
    }, [gameState.gameDimension, gameState.boardTree, gameState.botPlayingAs])

    return (
        <div>
            <GetDimension />
            <TokenSelector />
            <div>
                {Object.entries(scores).map(([key, value]) => (
                    <div key={key}>
                        <strong>{key} - </strong>
                        {Object.entries(value).map((keyvaluepair) => (
                            <p1>
                                {' ' + keyvaluepair[0]}: {keyvaluepair[1]}
                            </p1>
                        ))}
                    </div>
                )) }
            </div>
            <Board depth={gameState.gameDimension} row={0} column={0} handleMove={handleMove} treeNode={gameState.boardTree} />
            <button onClick={analyzePosition}>
                submit board for analysis
            </button>
            <button onClick={setStateVariable.bind(this, "analysisMode", false)}>
                back
            </button>
        </div>
    )
}