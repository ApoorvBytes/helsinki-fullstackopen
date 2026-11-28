
import { useState } from 'react'

// Component for displaying one statistic in a table row
const StatisticLine = (props) => {
  return (
    <tr>
      <td>{props.text}</td>
      <td>{props.value}</td>
    </tr>
  )
}

// Reusable feedback button
const Button = (props) => {
  return (
    <button onClick={props.onClick}>
      {props.text}
    </button>
  )
}

// Component for displaying all statistics in an HTML table
const Statistics = (props) => {
  const all = props.good + props.neutral + props.bad

  const average = (props.good - props.bad) / all
  const positive = (props.good / all) * 100

  return (
    <div>
      <h2>Statistics</h2>

      <table>
        <tbody>
          <StatisticLine text="Good" value={props.good} />
          <StatisticLine text="Neutral" value={props.neutral} />
          <StatisticLine text="Bad" value={props.bad} />
          <StatisticLine text="All" value={all} />
          <StatisticLine text="Average" value={average} />
          <StatisticLine text="Positive" value={`${positive} %`} />
        </tbody>
      </table>
    </div>
  )
}

// Root component
const App = () => {
  const [good, setGood] = useState(0)
  const [neutral, setNeutral] = useState(0)
  const [bad, setBad] = useState(0)

  const all = good + neutral + bad

  return (
    <div>
      <h1>Give feedback</h1>

      <Button
        onClick={() => setGood(good + 1)}
        text="Good"
      />

      <Button
        onClick={() => setNeutral(neutral + 1)}
        text="Neutral"
      />

      <Button
        onClick={() => setBad(bad + 1)}
        text="Bad"
      />

      {all === 0
        ? <p>No feedback given</p>
        : <Statistics
            good={good}
            neutral={neutral}
            bad={bad}
          />
      }
    </div>
  )
}

export default App
