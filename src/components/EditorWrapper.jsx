import React, { useState, useEffect, useRef } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { autocompletion } from "@codemirror/autocomplete";
import { io } from "socket.io-client";
import ACTIONS from "../Actions";

const EditorWrapper = ({ roomId, username }) => {
  const editorRef = useRef();
  const socketRef = useRef(null);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("// Write your code here...");
  const [output, setOutput] = useState("");

  const getExtensions = () => {
    switch (language) {
      case "javascript":
        return javascript();
      case "html":
        return html();
      case "css":
        return css();
      case "python":
        return python();
      case "java":
        return java();
      case "cpp":
        return cpp();
      default:
        return javascript();
    }
  };

useEffect(() => {
  socketRef.current = io("http://localhost:5000", {
    transports: ["websocket"],
  });

  socketRef.current.emit(ACTIONS.JOIN, { roomId, username });

  socketRef.current.on(ACTIONS.CODE_CHANGE, ({ code }) => {
    if (code !== null) setCode(code);
  });

  socketRef.current.on(ACTIONS.JOINED, ({ username: joinedUser, socketId }) => {
    console.log(`${joinedUser} joined`);
    if (code !== "") {
      socketRef.current.emit(ACTIONS.SYNC_CODE, { socketId, code });
    }
  });

  return () => {
    socketRef.current.off(ACTIONS.CODE_CHANGE);
  };
}, []);


  // ⚡ Run code handler
  const runCode = () => {
    if (language === "javascript") {
      let logs = [];
      const originalLog = console.log;

      console.log = (...args) => {
        logs.push(args.join(" "));
        originalLog(...args);
      };

      try {
        const result = eval(code); // sirf JS
        if (result !== undefined) logs.push(String(result));
        setOutput(logs.join("\n"));
      } catch (err) {
        setOutput("❌ Error: " + err.message);
      } finally {
        console.log = originalLog; // restore log
      }
    } else {
      setOutput(`⚠️ Running ${language} requires backend setup!`);
    }
  };

  return (
    <div className="editor-container">
      <div className="editor-header">
        <h2>⚡ Code Editor</h2>
        <select
          onChange={(e) => setLanguage(e.target.value)}
          value={language}
          className="language-select"
        >
          <option value="javascript">JavaScript</option>
          <option value="html">HTML</option>
          <option value="css">CSS</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>
      </div>

      <CodeMirror
        ref={editorRef}
        value={code}
        height="400px"
        theme="dark"
        extensions={[getExtensions(), autocompletion()]}
        onChange={(val) => {
          setCode(val);
          socketRef.current.emit(ACTIONS.CODE_CHANGE, { roomId, code: val });
        }}
      />

      <button className="btn-run" onClick={runCode}>
        ▶ Run
      </button>

      <div className="output">
        <h3>🖥️ Output:</h3>
        <pre>{output}</pre>
      </div>
    </div>
  );
};

export default EditorWrapper;
