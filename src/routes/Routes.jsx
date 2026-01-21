import React from 'react';
import {
    createBrowserRouter,
  } from "react-router";
import Root from '../pages/Root/Root';
import ErrorPage from '../pages/ErrorPage/ErrorPage';
import Home from '../pages/Home/Home';
import About from '../pages/About/About';
import Books from '../pages/Books/Books';
import BookDetails from '../pages/BookDetails/BookDetails';
import Watchlist from '../pages/Watchlist/Watchlist';
import SignIn from '../pages/SignIn/SignIn';
import SignUp from '../pages/SignUp/SignUp';
import PagesToRead from '../pages/PagesToRead/PagesToRead';
import Profile from '../pages/Profile/Profile';
import CreatePost from '../pages/Profile/CreatePost';
import MyPosts from '../pages/Profile/MyPosts';
import BrowsePosts from '../pages/Profile/BrowsePosts';
import UserProfile from '../pages/Profile/UserProfile';

export const router = createBrowserRouter([
    {
      path: "/",
      Component: Root,
      errorElement: <ErrorPage></ErrorPage>,
      children: [
        {
            index: true,
            path:"/",
            loader: () => fetch('http://localhost:8080/books').then(res => res.json()),
            Component: Home,
        },
        {
            path:"/listed-books",
            loader: () => fetch('http://localhost:8080/books').then(res => res.json()),
            Component: Watchlist,
        },
        {
            path:"/pages-to-read",
            loader: () => fetch('http://localhost:8080/books').then(res => res.json()),
            Component: PagesToRead,
        },
        {
            path:"/book-details/:id",
            loader: () => fetch('http://localhost:8080/books').then(res => res.json()),
            Component: BookDetails,
        },
        {
            path:"/signin",
            Component: SignIn,
        },
        {
            path:"/signup",
            Component: SignUp,
        },
        {
            path:"/profile",
            Component: Profile,
        },
        {
            path:"/profile/create-post",
            Component: CreatePost,
        },
        {
            path:"/profile/posts",
            Component: MyPosts,
        },
        {
            path:"/browse-posts",
            Component: BrowsePosts,
        },
        {
            path:"/user/:userId",
            Component: UserProfile,
        },
      ]
    },
  ]);