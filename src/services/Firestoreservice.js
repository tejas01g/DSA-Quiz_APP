import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

/**
 * Saves a completed quiz attempt into a subcollection named after the
 * category itself, nested under the user's document:
 *
 *   users/{uid}/arrays/{attemptId}
 *   users/{uid}/linked_list/{attemptId}
 *   users/{uid}/trees/{attemptId}
 *   users/{uid}/dp/{attemptId}
 *
 * It also updates aggregate stats on the parent user doc
 * (totalScore, totalQuizzes, totalCorrect, totalAnswered) using
 * FieldValue.increment so HomeScreen can show real numbers.
 *
 * @param {string} category   e.g. 'arrays', 'linked_list', 'trees', 'dp'
 * @param {object} params
 * @param {number} params.score
 * @param {Array}  params.results   // [{ correct, skipped, chosen }, ...]
 * @param {Array}  params.questions // original question objects for this attempt
 */
export const saveQuizAttempt = async (category, { score, results, questions }) => {
    const user = auth().currentUser;
    if (!user) {
        console.log('saveQuizAttempt: no authenticated user, skipping save');
        return null;
    }

    const uid = user.uid;
    const correctCount = results.filter(r => r.correct).length;
    const totalCount = results.length;

    const attempt = {
        category,
        score,
        correctCount,
        totalCount,
        accuracy: totalCount > 0 ? +((correctCount / totalCount) * 100).toFixed(1) : 0,
        results,
        // store just question text + correct answer index, not the whole bank
        questions: questions.map(q => ({ q: q.q, ans: q.ans })),
        createdAt: firestore.FieldValue.serverTimestamp(),
    };

    const userRef = firestore().collection('users').doc(uid);
    // Subcollection name === category name
    const attemptRef = userRef.collection(category).doc();

    const batch = firestore().batch();

    batch.set(attemptRef, attempt);

    batch.set(
        userRef,
        {
            totalScore: firestore.FieldValue.increment(score),
            totalQuizzes: firestore.FieldValue.increment(1),
            totalCorrect: firestore.FieldValue.increment(correctCount),
            totalAnswered: firestore.FieldValue.increment(totalCount),
            lastQuizAt: firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
    );

    try {
        await batch.commit();
        return attemptRef.id;
    } catch (err) {
        console.log('saveQuizAttempt: failed to save', err);
        throw err;
    }
};

/**
 * Fetches aggregate stats + derived accuracy for HomeScreen.
 * Returns { totalScore, totalQuizzes, accuracy } with safe defaults.
 */
export const fetchUserQuizStats = async () => {
    const user = auth().currentUser;
    if (!user) return { totalScore: 0, totalQuizzes: 0, accuracy: 0 };

    const snap = await firestore().collection('users').doc(user.uid).get();
    const data = snap.data() || {};

    const totalScore = data.totalScore || 0;
    const totalQuizzes = data.totalQuizzes || 0;
    const totalCorrect = data.totalCorrect || 0;
    const totalAnswered = data.totalAnswered || 0;
    const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    return { totalScore, totalQuizzes, accuracy };
};

/**
 * Live subscription version, if you'd rather use onSnapshot in HomeScreen.
 * Returns the unsubscribe function.
 */
export const subscribeToUserQuizStats = (onUpdate) => {
    const user = auth().currentUser;
    if (!user) {
        onUpdate({ totalScore: 0, totalQuizzes: 0, accuracy: 0 });
        return () => { };
    }

    return firestore()
        .collection('users')
        .doc(user.uid)
        .onSnapshot(snap => {
            const data = snap.data() || {};
            const totalScore = data.totalScore || 0;
            const totalQuizzes = data.totalQuizzes || 0;
            const totalCorrect = data.totalCorrect || 0;
            const totalAnswered = data.totalAnswered || 0;
            const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
            onUpdate({ totalScore, totalQuizzes, accuracy });
        }, err => console.log('subscribeToUserQuizStats error', err));
};