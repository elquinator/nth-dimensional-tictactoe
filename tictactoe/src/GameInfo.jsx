import { useContext } from "react"
import { StateContext } from "./App"

export function GameInfo() {
    const { gameState } = useContext(StateContext)
    return (
        <div style={{
            position: "relative",
            clear: "right",
            display: "block"
        }}>
            <p style={{
                fontSize: "25px"
            }}>
                dimension: {gameState.dimension}<br />
                vsync: ON<br />
                fps: 165<br/>
                ping: 25ms<br />
                {gameState.playerNames[0]}: X<br/>
                {gameState.playerNames[1]}: O<br/>
                ID: {gameState.gameId}
            </p>
        </div>
    )
}