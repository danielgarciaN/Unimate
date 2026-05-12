import React, { useState, useEffect } from 'react';
import { Text, View } from 'react-native';
import { Rating } from 'react-native-ratings';
import { doc, getDoc, updateDoc, increment, setDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { FIRESTORE_DB } from "../firebase/config";


export default function UniversityRating({ universityId }) {
  const [value, setValue] = useState(3);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const [rating, setRating] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const auth = getAuth();
        const user = auth.currentUser;
  
        if (user) {
          setUserId(user.uid);
    
          const userRef = doc(FIRESTORE_DB, 'users', user.uid);
          const userSnap = await getDoc(userRef);
    
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              hasVoted: false
            });
          } else {
            setHasVoted(userSnap.data().hasVoted);
          }
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchUniversityRating = async () => {
      try {
        const universityRef = doc(FIRESTORE_DB, 'university', universityId);
        const universitySnap = await getDoc(universityRef);
  
        setRating(universitySnap.data().rating);
      } catch (error) {
        console.error("Error fetching university rating:", error);
      }
    };
  
    if (!loading) {
      fetchUniversityRating();
    }
  }, [loading, universityId, hasVoted]);

  const vote = async (voteValue) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
  
      if (user) { 
        const userRef = doc(FIRESTORE_DB, 'users', user.uid);
  
        await setDoc(userRef, {
          hasVoted: true
        }, { merge: true });
  
        const universityRef = doc(FIRESTORE_DB, 'university', universityId);
  
        // Redondea voteValue a la mitad más cercana
        const roundedVoteValue = Math.round(voteValue * 2) / 2;
  
        const universitySnap = await getDoc(universityRef);
        const currentSumVotes = universitySnap.data().SumVotes;
        const currentNVotes = universitySnap.data().nVotes;
        const newSumVotes = currentSumVotes + roundedVoteValue;
        const newNVotes = currentNVotes + 1;
        const newRating = (newSumVotes / newNVotes).toFixed(1);
  
        await updateDoc(universityRef, {
          SumVotes: increment(roundedVoteValue),
          nVotes: increment(1),
          rating: newRating
        });
  
        // Actualiza el estado local después de votar
        setHasVoted(true);
        setRating(newRating);
      }
    } catch (error) {
      console.error("Error voting:", error);
    }
  };
  
  if (loading) {
    return <Text>Loading...</Text>;
  }
  
  function roundHalf(num) {
    return Math.round(num*2)/2;
  }

  return (
    <View>
      {hasVoted ? (
        <View>
          <Rating
            readonly
            fractions={1}
            startingValue={roundHalf(rating)}
            imageSize={30}
            tintColor="#B093DB"
          />
        </View>
      ) : (
        <View>
          <Rating
            onFinishRating={rating => {
              setValue(rating);
              vote(rating);
              setRating(rating); // Actualiza el estado rating con el valor votado
            }}
            fractions={1}
            startingValue={roundHalf(rating)} // muestra el rating real
            imageSize={35}
            tintColor="#B093DB"
          />
        </View>
      )}
    </View>
  );
  
}
