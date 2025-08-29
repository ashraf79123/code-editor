import React, { useState, useRef, useEffect } from "react";
import Client from "../components/Client";
import EditorWrapper from "../components/EditorWrapper";
import { initSocket } from "../socket";
import { toast } from "react-toastify";
import ACTIONS from "../Actions";
import {
  useLocation,
  useNavigate,
  Navigate,
  useParams,
} from "react-router-dom";

const EditorPage = () => {
  const socketRef = useRef(null);
  const location = useLocation();
  const { roomId } = useParams();
  const Reactnavigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [code, setCode] = useState(""); // 🔹 editor ka code yahan store hoga

  useEffect(() => {
    const init = async () => {
      socketRef.current = await initSocket();

      function handleError(err) {
        console.log("socket error", err);
        toast.error("Socket connection failed, try again later.");
        Reactnavigate("/");
      }

      socketRef.current.on("connect_error", handleError);
      socketRef.current.on("connect_failed", handleError);

      socketRef.current.emit(ACTIONS.JOIN, {
        roomId,
        username: location.state?.username,
      });

      socketRef.current.on(
        ACTIONS.JOINED,
        ({ clients, username, socketId }) => {
          if (username !== location.state?.username) {
            toast.success(`${username} joined the room`);
            console.log(socketId);
          }
          setClients(clients);
        }
      );

      socketRef.current.on(ACTIONS.DISCONNECTED, ({ socketId, username }) => {
        toast.success(`${username} left the room`);
        setClients((prev) => {
          return prev.filter((client) => client.socketId !== socketId);
        });
      });
    };

    init();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current.off(ACTIONS.JOINED);
        socketRef.current.off(ACTIONS.DISCONNECTED);
      }
    };
  }, []);


  async function copyRoomId(){
    try{
      await navigator.clipboard.writeText(roomId);
      toast.success("Room ID copied to clipboard");
    }catch(err){
      console.log("Error copying room ID:", err);
      toast.error("Failed to copy room ID");
    }
  }

  function leaveRoom(){
    Reactnavigate("/")
  }

  if (!location.state) {
    return <Navigate to="/" />;
  }



  return (
    <div className="mainWrap">
      {/* Left Sidebar */}
      <div className="aside">
        <div className="asideInner">
          <div className="logo">
            <h1>⚡</h1>
          </div>

          <h3 className="connected">Connected</h3>

          <div className="clientsLists">
            {clients.map((client) => (
              <Client username={client.username} key={client.socketId} />
            ))}
          </div>
        </div>
        <button className="btn" onClick={copyRoomId}>Copy Room ID</button>
        <button className="btn " onClick={leaveRoom}>Leave</button>
      </div>

      {/* Editor Section */}
      {/* Editor Section */}
      <div className="editor">
        <div className="editorContent">
          <EditorWrapper code={code} onChange={setCode} />
          

        </div>

    
      </div>
    </div>
  );
};

export default EditorPage;
