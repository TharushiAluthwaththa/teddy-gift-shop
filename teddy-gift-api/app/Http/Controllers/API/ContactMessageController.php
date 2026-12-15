<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    // Customer sends a contact message
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        $contactMessage = ContactMessage::create($validated);

        return response()->json([
            'message' => 'Your message has been sent successfully.',
            'data' => $contactMessage,
        ], 201);
    }

    // Admin views all contact messages
    public function index()
    {
        $messages = ContactMessage::latest()->paginate(15);

        return response()->json($messages);
    }

    // Admin views one contact message
    public function show($id)
    {
        $message = ContactMessage::findOrFail($id);

        return response()->json($message);
    }

    // Admin updates message status
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:unread,read,replied',
        ]);

        $message = ContactMessage::findOrFail($id);
        $message->update($validated);

        return response()->json([
            'message' => 'Contact message status updated successfully.',
            'data' => $message,
        ]);
    }

    // Admin deletes a contact message
    public function destroy($id)
    {
        $message = ContactMessage::findOrFail($id);
        $message->delete();

        return response()->json([
            'message' => 'Contact message deleted successfully.',
        ]);
    }
}