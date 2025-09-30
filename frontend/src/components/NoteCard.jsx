import { useState } from "react";
import { Link } from "react-router";

import { PenSquareIcon, Trash2Icon } from "lucide-react";
import { formatDate } from "../lib/utils";
import api from "../lib/axios";
import toast from "react-hot-toast";

const NoteCard = ({ note, setNotes }) => {
	const [showConfirm, setShowConfirm] = useState(false);
	const [noteToDelete, setNoteToDelete] = useState(null);

	const confirmDelete = (e, id) => {
		e.preventDefault();

		setNoteToDelete(id);

		setShowConfirm(true);
	};

	const handleDelete = async () => {
		try {
			await api.delete(`/notes/${noteToDelete}`);

			setNotes((prev) => prev.filter((note) => note._id !== noteToDelete));

			toast.success("Note deleted successfully");
		} catch (error) {
			console.error("Error deleting note:", error);

			const isRateLimited = error?.response?.status === 429;

			toast.error(isRateLimited ? "You're going too fast. Try again later." : "Failed to delete note");
		} finally {
			setShowConfirm(false);

			setNoteToDelete(null);
		}
	};

	return (
		<>
			<Link
				to={`/note/${note._id}`}
				className="card bg-base-100 hover:shadow-lg transition-all duration-200 border-t-4 border-[#1EB854]">
				<div className="card-body">
					<h3 className="card-title text-base-content">{note.title}</h3>
					<p className="text-base-content/70 line-clamp-3">{note.content}</p>
					<div className="card-actions justify-between items-center mt-4">
						<span className="text-sm text-base-content/60">{formatDate(new Date(note.createdAt))}</span>

						<div className="flex items-center gap-1">
							<PenSquareIcon className="size-4 text-[#1EB854] hover:text-[#1EA854] active:scale-90 transition-all duration-150" />
							<button onClick={(e) => confirmDelete(e, note._id)}>
								<Trash2Icon className="size-4 text-error hover:bg-transparent hover:shadow-none active:scale-90 transition-all duration-150" />
							</button>
						</div>
					</div>
				</div>
			</Link>

			{/* Confirmation Modal */}
			{/* Forest-Themed DaisyUI Modal */}
			{showConfirm && (
				<div className="modal modal-open">
					<div className="modal-box bg-green-100 text-green-900 border border-green-400 shadow-md">
						<h3 className="font-bold text-lg">Delete this note?</h3>
						<p className="py-2">This action is permanent and cannot be undone.</p>
						<div className="modal-action">
							<button
								onClick={() => setShowConfirm(false)}
								className="btn btn-sm border border-green-500 text-green-700 bg-green-200 hover:bg-green-200 hover:border-green-500 hover:text-green-700">
								Cancel
							</button>
							<button
								onClick={handleDelete}
								className="btn btn-sm bg-red-500 text-white hover:bg-red-600">
								Delete
							</button>
						</div>
					</div>
					<div
						className="modal-backdrop bg-black/40"
						onClick={() => setShowConfirm(false)}></div>
				</div>
			)}
		</>
	);
};

export default NoteCard;
