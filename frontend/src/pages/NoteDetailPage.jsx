import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import api from "../lib/axios";
import toast from "react-hot-toast";
import { ArrowLeftIcon, LoaderIcon, Trash2Icon } from "lucide-react";

const NoteDetailPage = () => {
	const [note, setNote] = useState(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);

	const navigate = useNavigate();
	const { id } = useParams();

	useEffect(() => {
		const fetchNote = async () => {
			try {
				const res = await api.get(`/notes/${id}`);

				setNote(res.data.note);
			} catch (error) {
				console.error("Error in fetching note.", error);

				if (error.response.status === 429) {
					toast.error("You're going too fast. Please wait a bit.", {
						duration: 3000,
						icon: "⏱️",
					});
				} else {
					toast.error("Failed to fetch note.");
				}
			} finally {
				setLoading(false);
			}
		};

		if (id) fetchNote();
	}, [id]);

	const handleDelete = async () => {
		try {
			await api.delete(`/notes/${id}`);

			toast.success("Note deleted.");

			navigate("/");
		} catch (error) {
			console.error("Error deleting the note:", error);

			if (error.response.status === 429) {
				toast.error("You're going too fast. Please wait a bit.", {
					duration: 3000,
					icon: "⏱️",
				});
			} else {
				toast.error("Failed to delete note.");
			}
		} finally {
			setShowConfirm(false);
		}
	};

	const handleSave = async () => {
		if (!note.title.trim() || !note.content.trim()) {
			toast.error("Please add a title or content.");
			return;
		}

		setSaving(true);

		try {
			await api.put(`/notes/${id}`, note);

			toast.success("Note updated successfully!");

			navigate("/");
		} catch (error) {
			console.error("Error saving the note:", error);
			toast.error("Failed to update note.");
		} finally {
			setSaving(false);
		}
	};

	if (loading || !note) {
		return (
			<div className="flex flex-col items-center justify-center py-20 text-primary space-y-3">
				<span className="loading loading-spinner loading-lg"></span>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-base-200">
			<div className="container mx-auto px-4 py-8">
				<div className="max-w-2xl mx-auto">
					<div className="flex items-center justify-between mb-6">
						<Link
							to="/"
							className="btn btn-outline border-green-500 text-green-700 hover:bg-green-100">
							<ArrowLeftIcon className="h-5 w-5" />
							Back to Notes
						</Link>
						<button
							onClick={() => setShowConfirm(true)}
							className="btn btn-outline border-red-500 text-red-600 hover:bg-red-100">
							<Trash2Icon className="h-5 w-5" />
							Delete Note
						</button>
					</div>

					<div className="card bg-base-100 shadow-md border border-base-200">
						<div className="card-body">
							<div className="form-control mb-4">
								<label className="label">
									<span className="label-text text-green-800">Title</span>
								</label>
								<input
									type="text"
									placeholder="Note title"
									className="input input-bordered"
									value={note.title}
									onChange={(e) => setNote({ ...note, title: e.target.value })}
								/>
							</div>

							<div className="form-control mb-4">
								<label className="label">
									<span className="label-text text-green-800">Content</span>
								</label>
								<textarea
									placeholder="Write your note here..."
									className="textarea textarea-bordered h-32"
									value={note.content}
									onChange={(e) => setNote({ ...note, content: e.target.value })}
								/>
							</div>

							<div className="card-actions justify-end">
								<button
									className="btn bg-green-600 hover:bg-green-700 text-white"
									disabled={saving}
									onClick={handleSave}>
									{saving ? "Saving..." : "Save Changes"}
								</button>
							</div>
						</div>
					</div>

					{/* Forest-Styled Confirmation Modal */}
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
				</div>
			</div>
		</div>
	);
};

export default NoteDetailPage;
