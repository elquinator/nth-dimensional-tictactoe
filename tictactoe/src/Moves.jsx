import {useContext} from "react";
import { StateContext } from "./App";
import logo from "./tictactoelogo.png"
import { DEBUGMODE } from "./constants";
import _ from "lodash";


export function MainMenu() {
    const { setStateVariable } = useContext(StateContext)


    return (
        <div style={{
            width: "100%",
            display: "block"
        }}>
            <div style={{
                width: "100%",
                display: "block"
            }}>
                <img src={logo} style={{
                    scale: "50%",
                    width: "100%"
                }} />
                <h1 style={{
                    marginTop:"0px"
                }}>
                    play now!
                </h1>
            </div>
            <div style={{
                marginTop: "300px",
                width:"100%",
                alignContent: "center",
              }}>
                <button onClick={setStateVariable.bind(this,  "gamemodeSelected",  'createGame')} style={{
                    width: "250px",
                    height: "50px",
                    fontSize: "20px"
                }}>
                    create game
                </button>
                <button onClick={setStateVariable.bind(this,  "gamemodeSelected",  'joinGame')} style={{
                    width: "250px",
                    height: "50px",
                    fontSize: "20px"
                }}>
                    join game
                </button>
            </div>
            <div>
                <button onClick={setStateVariable.bind(this,  "gamemodeSelected",  'botGame')} style={{
                    width: "250px",
                    height: "50px",
                    fontSize: "20px"
                }}>
                    play bot
                </button>
            </div>
            <div>
                <button onClick={setStateVariable.bind(this, "analysisMode", true)}>
                    analysis
                </button>
            </div>
        </div>
    );
}

export default function Moves() {
    const { gameState, pathUrl } = useContext(StateContext);
    const letters = ['A', 'B', 'C'];
    const undoMove = () => {
        fetch(pathUrl, {
            method: "PUT",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'undoMove',
                playerWhoRequestedUndo: gameState.username
            })
        })
    }
    const doMoves = () => {
        let moves = prompt("moves:");
        if (!moves) {
            return;
        }
        moves = moves.split(' ');
        let newMoves = [];
        for (const move of moves) {
            newMoves.push(move.split('').map((moveToken) => { const index = letters.indexOf(moveToken); return Number(index !== -1 ? index : moveToken-1) }));
        }
        fetch(pathUrl, {
          method: "PUT",
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'setMoves',
            moves: newMoves
          })
        })
    }
    return (
        <div style={{
            border:"5px solid #031433",
            paddingRight:"50px",
            backgroundColor:"#222222",
            fontFamily:"monospace"
        }}>
            <ol>
                {gameState.moveList.map((move) =>
                <li key={move} style={{
                    color:"white"
                }}>{move.map((coord,index) =>
                    index%2===0?letters[coord]:coord+1
                    )}</li>
                )}
            </ol>
            {!gameState.spectatorStatus && (<div>
                {gameState.isUndoEnabled && (<button onClick={undoMove}>
                    Request Undo Move
                </button>)}
                {DEBUGMODE && (<button onClick={doMoves}>
                    setMoveList
                </button>)}
            </div>)}
        </div>
    )
}

