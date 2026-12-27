import { useContext, useState, useCallback, useEffect } from "react"
import { StateContext } from "./App"
import Board from "./Board"
import { GameInfo } from "./GameInfo"
import Moves, { MainMenu } from "./Moves"
import { PLAYERS, HOSTURL } from "./constants"
import {BoardTree, evaluateMoveOnBoardTree} from "./util";
import _ from "lodash"

export function EndGameScreen() {
    const { gameState, resetGameState } = useContext(StateContext);
    return (
        <div style={{
            position: "fixed",
            display: "grid",
            height: "100vh",
            width: "100vw",
            placeContent: "center",
            zIndex: "1"
        }}>
            <div style={{
                backgroundColor: "#838383dc",
                padding: "30px",
                width: "100vw",
                border: "1px solid black"
            }}>
                <h1
                    style={{
                        color: `${gameState.gameWinner === '-' ? 'grey' : gameState.gameWinner === gameState.playerIdentifier ? 'green' : '#940000'}`,
                        textShadow: "3px 4px 1px #120000",
                        fontSize: "4em"
                    }}
                >
                    {gameState.gameWinner === '-' ? 'Draw!' : gameState.gameWinner === gameState.playerIdentifier ? 'You Won!' : 'You Lost!'}
                </h1>
                <p1>
                    {gameState.gameWinner === '-' ? 'All that time for nothing' : `${gameState.gameWinner} Won`}
                </p1>
                <br/>
                <button onClick={resetGameState} style={{
                    marginTop: "50px"
                }}>
                    Main Menu
                </button>
            </div>
        </div>
    )
}

export function TitleScreen() {
    return (
        <MainMenu/>
    )
}

export function WaitingForPlayerScreen() {
    const { gameState } = useContext(StateContext);
    return (
        <div style={{
            width:"100%",
            alignContent: "center"
        }}>
        <h1>username: {gameState.username}</h1>
        <h1>player: {gameState.playerIdentifier}</h1>
        <h2>waiting for another player...</h2>
        <p1>gameID: {gameState.gameId}</p1>
        </div>
    )
}

export function GameActiveScreen(props) {
    const { gameState, currentPlayer, resetGameState } = useContext(StateContext);
    return (
        <>
            <button onClick={resetGameState} style={{
                position: "absolute",
                top: 5,
                left: 0,
            }}>
                Quit Game
            </button>
            {!gameState.spectatorStatus ? (
                <div style={{
                    backgroundColor: "#ddd"
                }}>
                {gameState.gameWinner === '' ? (
                    <h1>
                        {`${gameState.playerNames[PLAYERS.indexOf(currentPlayer)]}'s`} turn ({gameState.playerIdentifier === currentPlayer ? "make a move" : "waiting for move from other guy"})
                    </h1>)
                    : (
                    <h1>
                        {gameState.gameWinner === '-' ? 'at least you didnt lose' : gameState.gameWinner === gameState.playerIdentifier ? "congratulations" : "better luck next time"}
                    </h1>)}
                </div>) :
                //spectator's view
                (<div style={{
                    backgroundColor: "#ddd"
                }}>
                    <h1>
                        Spectating {`${gameState.playerNames[0]} and `}{`${gameState.playerNames[1]}'s game:`} {`it is ${gameState.playerNames[PLAYERS.indexOf(currentPlayer)]}'s`} turn
                    </h1>
                </div>)
            }
            <div style={{
                display:"flex"
            }}>
                <Moves/>
                {!gameState.spectatorStatus && (<GameInfo/>)}
                <Board depth={gameState.gameDimension} row={0} column={0} handleMove={props.handleMove} treeNode={gameState.boardTree} />
            </div>
        </>
    )
}

const buttonStyle = {
    height: '10px',
    width: '10px'
}
const labelStyle = {
    fontSize: '15px',
    marginLeft: '20px'
}

function PlayerInfo() {
    return (
        <h1>
            Hello player!
        </h1>
    )
}

function updateDimension(dimension, setStateVariable) {
    setStateVariable("gameDimension", dimension)
    setStateVariable("boardTree", new BoardTree(null, dimension, 0, 0))
    console.log(dimension)
}

export function GetDimension() {
    const { gameState, setStateVariable } = useContext(StateContext);
    return (
        <div>
            <label>
                dimension: 
            </label>
            <input type='number' id="gameDimension" value={gameState.gameDimension} onChange={(event) => {updateDimension(parseInt(event.target.value), setStateVariable)}} min='1' max='6' placeholder="#" required/>
        </div>
    )
}

function GetUserName() {
    const { setStateVariable } = useContext(StateContext);
    return (
        <div>
            <label>
                username:
            </label>
            <input type='text' id="username" onChange={(event) => setStateVariable("username", event.target.value)} placeholder="username"/>
        </div>
    )
}

function GetGameId() {
    return (
        <div>
            <label>
                game id:
            </label>
            <input type='text' id="gameId" placeholder="gameID (e.g. 123456)" pattern="^[0-9]{1,6}$" required />
        </div>
    )
}

function PlayerSelect() {
    const { gameState, setStateVariable } = useContext(StateContext);
    const handleButtonChange = (event) => {
        setStateVariable("playerIdentifier", event.target.value);
        console.log(gameState.playerIdentifier);
    }
    return (
        <div>
            <p>choose your symbol</p>
            <label style={labelStyle}>
                <input 
                    type="radio" 
                    name="player" 
                    value="X" 
                    checked={gameState.playerIdentifier === 'X'} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> X
            </label>
            <label style={labelStyle}>
                <input 
                    type="radio"
                    name="player"
                    value="O"
                    checked={gameState.playerIdentifier === 'O'}
                    onChange={handleButtonChange}
                    style={buttonStyle}     
                /> O
            </label>
            <label style={labelStyle}>
                <input 
                    type="radio" 
                    name="player" 
                    value="-" 
                    checked={gameState.playerIdentifier === '-'} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> random
            </label>
        </div>
    )
}

function DifficultySelect() {
    const { gameState, setStateVariable } = useContext(StateContext);
    const handleButtonChange = (event) => {
        setStateVariable("botDifficulty", event.target.value);
    }
    return (
        <div>
            <p>choose difficulty</p>
            <label style={{...labelStyle, color:'green'}}>
                <input 
                    type="radio" 
                    name="botDifficulty" 
                    value="easy" 
                    checked={gameState.botDifficulty === 'easy'} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> easy
            </label>
            <label style={{ ...labelStyle, color: 'orange' }}>
                <input 
                    type="radio"
                    name="botDifficulty"
                    value="medium"
                    checked={gameState.botDifficulty === 'medium'}
                    onChange={handleButtonChange}
                    style={buttonStyle}   
                /> medium
            </label>
            <label style={{...labelStyle, color:'red'}}>
                <input 
                    type="radio" 
                    name="botDifficulty" 
                    value="hard" 
                    checked={gameState.botDifficulty === 'hard'} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> hard
            </label>
            <label style={{...labelStyle, color:'purple'}}>
                <input 
                    type="radio" 
                    name="botDifficulty" 
                    value="insane" 
                    checked={gameState.botDifficulty === 'insane'} 
                    onChange={handleButtonChange}
                    style={buttonStyle}
                /> insane
            </label>
        </div>
    )
}

function MiscRuleSelect() {
    const { setStateVariable } = useContext(StateContext);
    return (
        <div style={{ marginTop: "25px" }}>
            <h3>
                Extra Options:
            </h3>
            <label>
                Enable Undos
            </label>
            <input type="checkbox" id="enableUndos" onChange={setStateVariable.bind(this, "undoEnabled", true)}/>
        </div>
    )
}

function DevTools() {
    const { setStateVariable } = useContext(StateContext);
    return (
        <div style={{ marginTop: "25px" }}>
            <h3>
                Dev Options:
            </h3>
            <label>
                Bot Thinking Allotment (mcts rounds):
            </label>
            <input type="text" id="botRoundAllotment" onChange={(event) => setStateVariable("botRoundAllotment", parseInt(event.target.value))} placeholder="6000"/>
        </div>
    )
}

export function RuleSelectionScreen() {
    const { gameState, setStateVariable } = useContext(StateContext);

    const joinGame = useCallback(async (gameId) => {
        let botRoundAllotment = null;
        if (!/^[0-9]{1,6}$/.test(gameId)) {
            const gameIdBox = document.getElementById('gameId').value;
            gameId = gameIdBox;
        }
        const usernameBox = document.getElementById('username').value;
        if (gameState.gamemodeSelected === "botGame") {
            const botRoundAllotmentBox = document.getElementById('botRoundAllotment').value;
            botRoundAllotment = botRoundAllotmentBox.split(' ').join('') === '' ? 6000 : parseInt(botRoundAllotmentBox);
            setStateVariable("botRoundAllotment", botRoundAllotment);
        }
        const username = usernameBox.split(' ').join('') === '' ? 'UnnamedLoser' : usernameBox;
        setStateVariable("username", username)
        setStateVariable("gameId", gameId);
        const response = await fetch(HOSTURL+'/'+gameId, {
            method: "PUT",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: gameState.gamemodeSelected === 'botGame' ? 'playComputer' : 'join',
                playerName: username,
                playerIdentifier: gameState.playerIdentifier,
                botDifficulty: gameState.botDifficulty,
                botRoundAllotment: botRoundAllotment
            })
        });
        const jsonResponse = await response.json();
        setStateVariable("playerIdentifier", jsonResponse.playerIdentifier);
        setStateVariable("isUndoEnabled", jsonResponse.undoEnabled);
        if (jsonResponse.error) {
            alert("Game does not exist vro.");
        }
        else if (jsonResponse.response === "game is full") {
            setStateVariable("spectatorStatus", true);
        }
    }, [gameState.botDifficulty, gameState.playerIdentifier, gameState.gamemodeSelected]);

    const createGame = useCallback(async () => {
//        const dimensionBox = Number(document.getElementById('gameDimension').value);
//        setStateVariable("gameDimension", dimensionBox);
//        setStateVariable("boardTree", _.cloneDeep(new BoardTree(null, dimensionBox, 0, 0)));
        const response = await fetch(HOSTURL, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                gameDimension: gameState.gameDimension,
                undoEnabled: gameState.isUndoEnabled
            })
        });
        const jsonResponse = await response.json();
        const gameId = jsonResponse.gameID;
        joinGame(gameId);
        setStateVariable("isGameCreated", true);
    }, [joinGame, gameState.isUndoEnabled, gameState.gameDimension]);

    const formSubmit = (event) => {
        event.preventDefault();
        switch (gameState.gamemodeSelected) {
            case "joinGame":
                joinGame()
                break;
            default: // should be both case createGame and botGame
                createGame();
                break;
        }
    }

    return (
        <form onSubmit={formSubmit} style={{
            position: "fixed",
            height: "100%",
            width: "100%"
        }}>
            <PlayerInfo />
            <GetUserName />
            {gameState.gamemodeSelected === "joinGame" ? (<GetGameId />) : (<GetDimension />)}
            {!(gameState.gamemodeSelected === "joinGame") && <PlayerSelect />}
            {(gameState.gamemodeSelected === "botGame") && <DifficultySelect />}
            {!(gameState.gamemodeSelected === "joinGame") && <MiscRuleSelect />}
            {(gameState.gamemodeSelected) === "botGame" && <DevTools />}
            <div style={{
                position: "absolute",
                width: "100%",
                bottom: "0px",
                display: "flex",
                justifyContent: "center",
                marginBottom: "100px"
            }} >
                <button onClick={setStateVariable.bind(this,  "gamemodeSelected",  "")} style={{
                    marginRight: "20px",
                    height: "25px",
                    width: "50px"
                }} >
                    Back
                </button>
                <button type="submit" style={{ 
                    justifyContent: "center",
                    height: "25px",
                    width: "50px"
            }} >
                    Start!
                </button>
            </div>
        </form>
    )
}