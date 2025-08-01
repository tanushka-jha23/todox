import { useState, useCallback, useEffect, useRef } from 'react';
import Auth from './Auth.jsx';
import './App.css';

const DATA_API_URL = import.meta.env.VITE_DATA_API_URL;

function App() {
    const [loggedIn, setLoggedIn] = useState(false);
    const login = (token) => {
        localStorage.setItem('jwt', token);
        setLoggedIn(true);
    }

    const logout = () => {
        localStorage.removeItem('jwt');
        setLoggedIn(false);
    }

    useEffect(() => {
        const controller = new AbortController();
        fetch(`${DATA_API_URL}/verify`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwt')}`,
            },
            signal: controller.signal,
        })
        .then(response => setLoggedIn(response.ok))
        .catch(e => {
            if(e.name == 'AbortError') return;
            throw e;
        });

        return () => {
            controller.abort();
        };
    }, []);

    
    return (
        loggedIn ?
            <Todox logout={logout} /> :
            <Auth login={login} />
    )
}

function Todox({logout}) {
    const [tasklist, setTasklist] = useState(new Map());
    const [task, setTask] = useState('');
    const inputRef = useRef(null);

    const handleKeyPress = useCallback((event) => {
        if(event.key == '/') {
            event.preventDefault();
            inputRef.current.focus();
        }
    }, []);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [handleKeyPress]);

    useEffect(() => {
        const controller = new AbortController();
        fetch(`${DATA_API_URL}/task/list`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwt')}`,
            },
            signal: controller.signal
        })
        .then(response => response.json())
        .then(json => {
            const newTasklist = new Map();
            Object.entries(json).toReversed().forEach(([task, status]) => newTasklist.set(task, {done: !!status}));
            setTasklist(newTasklist);
        })
        .catch(e => {
            if(e.name != 'AbortError') throw e;
        })
        
        return () => {
            controller.abort();
        }

    }, []);

    const addTask = () => {
        if(task.trim().length === 0) return;
        const newTasklist = new Map(tasklist);
        newTasklist.set(task.trim(), {done: false});
        fetch(`${DATA_API_URL}/task/add`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwt')}`,
                'Content-type': 'application/json'
            },
            body: JSON.stringify({
                task: task.trim(),
            }),
        })
        .then(response => {
            if(response.ok) {
                setTasklist(newTasklist);
                setTask("");
            }
        })
        .catch(e => {throw e});
    }

    const toggleChecked = (task) => {
        const newTasklist = new Map(tasklist);
        newTasklist.set(task, {done: !tasklist.get(task).done});
        const status = newTasklist.get(task).done ? "done" : "pending"
        fetch(`${DATA_API_URL}/task/set/${status}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwt')}`,
                'Content-type': 'application/json'
            },
            body: JSON.stringify({
                task: task.trim(),
            }),

        })
        .catch(e => {throw e});
        setTasklist(newTasklist);
    }

    return (
        <>
            <div className="heading-container">
                <h1 id="todox-heading">todox</h1>
                <button className="light-button" onClick={logout}>logout</button>
            </div>
            <hr align="left" width="30%" color="lightgray" />
            <ul className="tasklist">
                {Array.from(tasklist.entries()).map(([task, data]) => (
                    <li key={task}>
                        <Task task={task} isDone={data.done} toggle={toggleChecked} />
                    </li>
               ))}
            </ul>
            <div className="task-input">
                <input 
                    placeholder="enter task"
                    value={task}
                    onKeyPress={e => {
                        if(e.key == "Enter") addTask()
                    }}
                    onChange={e => setTask(e.target.value)}
                    ref={inputRef}
                />
                <button onClick={addTask}>+</button>
            </div>
        </>
    );
}


function Task({task, isDone, toggle}) {
    return (
        <div className="task">
            <input type="checkbox" checked={isDone} onChange={() => toggle(task)} />
            {task}
        </div>
    )
}

export default App;
