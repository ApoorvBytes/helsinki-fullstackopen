
import { useState, useEffect } from 'react'
import personsService from './services/persons'
import Notification from './components/Notification'

// Search filter
const Filter = ({ searchName, handleSearchChange }) => {
  return (
    <div>
      Filter shown with:
      <input
        value={searchName}
        onChange={handleSearchChange}
      />
    </div>
  )
}

// Form for adding a person
const PersonForm = ({
  addPerson,
  newName,
  handleNameChange,
  newNumber,
  handleNumberChange
}) => {
  return (
    <form onSubmit={addPerson}>
      <div>
        name: <input
          value={newName}
          onChange={handleNameChange}
        />
      </div>

      <div>
        number: <input
          value={newNumber}
          onChange={handleNumberChange}
        />
      </div>

      <div>
        <button type="submit">add</button>
      </div>
    </form>
  )
}

// Display persons with Delete buttons
const Persons = ({ persons, deletePerson }) => {
  return (
    <div>
      {persons.map(person =>
        <div key={person.id}>
          {person.name} {person.number}
          <button onClick={() => deletePerson(person)}>
            delete
          </button>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [searchName, setSearchName] = useState('')
  const [successMessage, setSuccessMessage] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  // Fetch contacts from backend
  useEffect(() => {
    personsService
      .getAll()
      .then(response => {
        setPersons(response.data)
      })
  }, [])

  // Show success notification for 5 seconds
  const showNotification = (message) => {
    setSuccessMessage(message)
    setErrorMessage(null)

    setTimeout(() => {
      setSuccessMessage(null)
    }, 5000)
  }

  // Show error notification for 5 seconds
  const showError = (message) => {
    setErrorMessage(message)
    setSuccessMessage(null)

    setTimeout(() => {
      setErrorMessage(null)
    }, 5000)
  }

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleSearchChange = (event) => {
    setSearchName(event.target.value)
  }

  // Add or update a person
  const addPerson = (event) => {
    event.preventDefault()

    const existingPerson = persons.find(
      person => person.name === newName
    )

    if (existingPerson) {
      const confirmed = window.confirm(
        `${newName} is already added to phonebook. Replace the old number with a new one?`
      )

      if (confirmed) {
        const changedPerson = {
          ...existingPerson,
          number: newNumber
        }

        personsService
          .update(existingPerson.id, changedPerson)
          .then(response => {
            setPersons(currentPersons =>
              currentPersons.map(person =>
                person.id === existingPerson.id
                  ? response.data
                  : person
              )
            )

            setNewName('')
            setNewNumber('')

            showNotification(
              `${newName}'s number updated`
            )
          })
          .catch(error => {
            showError(
              `${existingPerson.name} was already deleted from the server`
            )

            setPersons(currentPersons =>
              currentPersons.filter(
                person => person.id !== existingPerson.id
              )
            )
          })
      }

      return
    }

    const personObject = {
      name: newName,
      number: newNumber
    }

    personsService
      .create(personObject)
      .then(response => {
        setPersons(currentPersons =>
          currentPersons.concat(response.data)
        )

        setNewName('')
        setNewNumber('')

        showNotification(
          `${newName} added to phonebook`
        )
      })
  }

  // Delete a person
  const deletePerson = (person) => {
    const confirmed = window.confirm(
      `Delete ${person.name}?`
    )

    if (confirmed) {
      personsService
        .remove(person.id)
        .then(() => {
          setPersons(currentPersons =>
            currentPersons.filter(
              p => p.id !== person.id
            )
          )
        })
    }
  }

  // Filter contacts
  const personsToShow = persons.filter(person =>
    person.name.toLowerCase().includes(
      searchName.toLowerCase()
    )
  )

  return (
    <div>
      <h2>Phonebook</h2>

      <Notification
        message={successMessage}
        type="success"
      />

      <Notification
        message={errorMessage}
        type="error"
      />

      <Filter
        searchName={searchName}
        handleSearchChange={handleSearchChange}
      />

      <h3>Add a new</h3>

      <PersonForm
        addPerson={addPerson}
        newName={newName}
        handleNameChange={handleNameChange}
        newNumber={newNumber}
        handleNumberChange={handleNumberChange}
      />

      <h3>Numbers</h3>

      <Persons
        persons={personsToShow}
        deletePerson={deletePerson}
      />
    </div>
  )
}

export default App
