import React from 'react'
import Avatar from 'react-avatar';

const Client = ({ username }) => {
  return (
    <div className='client'>
       <Avatar className='avatar' name={username} size={50} rounded="14px"/>
      <span className='userName'>{username}</span>
    </div>
  )
}

export default Client