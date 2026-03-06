// localStore.ts — localStorage-based data persistence layer
// Mirrors the Supabase DB schema so components can swap easily.

export interface Prediction {
    id: string;
    user_id: string;
    image_url: string;
    blood_group: string;
    diabetes_status: string;
    age_group: string;
    gender: string;
    confidence_score: number;
    created_at: string;
    patient_first_name: string | null;
    patient_last_name: string | null;
    patient_email: string | null;
    patient_phone: string | null;
    patient_address: string | null;
    isBookmarked?: boolean;
}

export interface Bookmark {
    id: string;
    user_id: string;
    prediction_id: string;
    created_at: string;
}

// ─── Predictions ─────────────────────────────────────────────────────────────

function getPredictions(): Prediction[] {
    try {
        return JSON.parse(localStorage.getItem("fp_predictions") || "[]");
    } catch {
        return [];
    }
}

function savePredictions(predictions: Prediction[]) {
    localStorage.setItem("fp_predictions", JSON.stringify(predictions));
}

export function insertPrediction(
    data: Omit<Prediction, "id" | "created_at" | "isBookmarked">
): { error: null | { message: string } } {
    try {
        const all = getPredictions();
        const newPrediction: Prediction = {
            ...data,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
        };
        all.push(newPrediction);
        savePredictions(all);
        return { error: null };
    } catch (e: any) {
        return { error: { message: e?.message ?? "Failed to save prediction" } };
    }
}

export function fetchPredictionsByUser(userId: string): Prediction[] {
    return getPredictions()
        .filter((p) => p.user_id === userId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function deletePrediction(id: string): void {
    savePredictions(getPredictions().filter((p) => p.id !== id));
    // also clean up bookmarks for this prediction
    saveBookmarks(getBookmarks().filter((b) => b.prediction_id !== id));
}

// ─── Bookmarks ────────────────────────────────────────────────────────────────

function getBookmarks(): Bookmark[] {
    try {
        return JSON.parse(localStorage.getItem("fp_bookmarks") || "[]");
    } catch {
        return [];
    }
}

function saveBookmarks(bookmarks: Bookmark[]) {
    localStorage.setItem("fp_bookmarks", JSON.stringify(bookmarks));
}

export function fetchBookmarksByUser(userId: string): Bookmark[] {
    return getBookmarks()
        .filter((b) => b.user_id === userId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function addBookmark(userId: string, predictionId: string): void {
    const all = getBookmarks();
    if (all.find((b) => b.user_id === userId && b.prediction_id === predictionId)) return;
    all.push({
        id: crypto.randomUUID(),
        user_id: userId,
        prediction_id: predictionId,
        created_at: new Date().toISOString(),
    });
    saveBookmarks(all);
}

export function removeBookmark(userId: string, predictionId: string): void {
    saveBookmarks(
        getBookmarks().filter(
            (b) => !(b.user_id === userId && b.prediction_id === predictionId)
        )
    );
}

export function removeBookmarkById(bookmarkId: string): void {
    saveBookmarks(getBookmarks().filter((b) => b.id !== bookmarkId));
}

export function isBookmarked(userId: string, predictionId: string): boolean {
    return getBookmarks().some(
        (b) => b.user_id === userId && b.prediction_id === predictionId
    );
}

/** Returns bookmarked predictions (joined) for a user, newest first */
export function fetchBookmarkedPredictions(userId: string): Array<{
    id: string;
    prediction_id: string;
    created_at: string;
    fingerprint_predictions: Prediction;
}> {
    const userBookmarks = fetchBookmarksByUser(userId);
    const allPredictions = getPredictions();
    return userBookmarks
        .map((bm) => {
            const pred = allPredictions.find((p) => p.id === bm.prediction_id);
            if (!pred) return null;
            return {
                id: bm.id,
                prediction_id: bm.prediction_id,
                created_at: bm.created_at,
                fingerprint_predictions: pred,
            };
        })
        .filter(Boolean) as any[];
}
