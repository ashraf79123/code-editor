import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { v4 as uuidv4 } from "uuid";
import { useNavigate } from 'react-router-dom';
const Home = () => {
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  const createNewRoom = (e) => {
    e.preventDefault();
    const id=uuidv4()
    setRoomId(id);
      toast.success("Created a new room");
  }

  const handleJoin = () => {
    if (!roomId || !username) {
      toast.error('Please enter Room ID & Username');
      return;
    }
  // Redirect
  console.log("Navigating to:", `/editor/${roomId}`);
 navigate(`/editor/${roomId}`, { state: { username } });
  };

 const handleInputEnter=(e)=>{
 if(e.code==="Enter"){

   handleJoin();
 }
}

  return (
    <div className="home-container">
      <div className="form-box">
        {/* Logo and Title */}
        <div className="logo">
          <h1 className='logo-1'>⚡</h1>
          <h2>Code Editor</h2>
        </div>

        {/* Inputs */}
        <input
          type="text"
          placeholder="Room ID"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          onKeyUp={handleInputEnter}
        />
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyUp={handleInputEnter}

        />

        {/* Join Button */}
        <button onClick={handleJoin}>Join</button>

        {/* Create New Room Link */}
        <p className="create-room">
          If you don’t have an invite then create a {" "}
          <a onClick={createNewRoom}>new room</a>
        </p>
      </div>
      <footer>
        Built with ❤️ by Ashraf <br />
        <a href="https://github.com/your-repo">git-hub</a>
      </footer>
    </div>
  );
};

export default Home;
