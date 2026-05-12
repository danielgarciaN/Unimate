import React from 'react';
import { Button, View } from 'react-native';

function UserList({ users, onStartChat }) {
  return (
    <View>
      {users.map(user => (
        <Button
          key={user.id}
          title={`Start chat with ${user.name}`}
          onPress={() => onStartChat(user.id)}
        />
      ))}
    </View>
  );
}

export default UserList;
