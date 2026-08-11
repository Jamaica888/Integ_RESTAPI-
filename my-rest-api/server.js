const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const {
    GraphQLSchema,
    GraphQLObjectType,
    GraphQLString,
    GraphQLInt,
    GraphQLList,
    GraphQLNonNull
} = require("graphql");

const app = express();
const PORT = 3000;

// Allows the API to receive JSON
app.use(express.json());

// Sample users data
let users = [
    {
        id: 1,
        name: "Regine",
        email: "reg@gmail.com"
    },
    {
        id: 2,
        name: "Jamaica",
        email: "jam@gmail.com"
    }
];


// =====================================================
// REST API
// =====================================================

// GET - Get all users
app.get("/api/users", (req, res) => {
    res.json(users);
});

// GET - Get one user
app.get("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const user = users.find(user => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.json(user);
});

// POST - Create a new user
app.post("/api/users", (req, res) => {
    const newUser = {
        id: users.length + 1,
        name: req.body.name,
        email: req.body.email
    };

    users.push(newUser);

    res.status(201).json(newUser);
});

// PUT - Replace a user
app.put("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex === -1) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    users[userIndex] = {
        id: id,
        name: req.body.name,
        email: req.body.email
    };

    res.json(users[userIndex]);
});

// PATCH - Update part of a user
app.patch("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const user = users.find(user => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    if (req.body.name) {
        user.name = req.body.name;
    }

    if (req.body.email) {
        user.email = req.body.email;
    }

    res.json(user);
});

// DELETE - Delete a user
app.delete("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex === -1) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const deletedUser = users.splice(userIndex, 1);

    res.json({
        message: "User deleted successfully",
        user: deletedUser[0]
    });
});


// =====================================================
// GRAPHQL
// =====================================================

// User GraphQL Type
const UserType = new GraphQLObjectType({
    name: "User",

    fields: {
        id: {
            type: GraphQLInt
        },

        name: {
            type: GraphQLString
        },

        email: {
            type: GraphQLString
        }
    }
});


// =====================================================
// GRAPHQL QUERIES
// =====================================================

const RootQuery = new GraphQLObjectType({
    name: "Query",

    fields: {

        // Get all users
        users: {
            type: new GraphQLList(UserType),

            resolve() {
                return users;
            }
        },

        // Get one user
        user: {
            type: UserType,

            args: {
                id: {
                    type: new GraphQLNonNull(GraphQLInt)
                }
            },

            resolve(parent, args) {
                return users.find(user => user.id === args.id);
            }
        }
    }
});


// =====================================================
// GRAPHQL MUTATIONS
// =====================================================

const Mutation = new GraphQLObjectType({
    name: "Mutation",

    fields: {

        // CREATE USER
        createUser: {
            type: UserType,

            args: {
                name: {
                    type: new GraphQLNonNull(GraphQLString)
                },

                email: {
                    type: new GraphQLNonNull(GraphQLString)
                }
            },

            resolve(parent, args) {
                const newUser = {
                    id: users.length + 1,
                    name: args.name,
                    email: args.email
                };

                users.push(newUser);

                return newUser;
            }
        },


        // UPDATE USER
        updateUser: {
            type: UserType,

            args: {
                id: {
                    type: new GraphQLNonNull(GraphQLInt)
                },

                name: {
                    type: GraphQLString
                },

                email: {
                    type: GraphQLString
                }
            },

            resolve(parent, args) {

                const user = users.find(user => user.id === args.id);

                if (!user) {
                    throw new Error("User not found");
                }

                if (args.name !== undefined) {
                    user.name = args.name;
                }

                if (args.email !== undefined) {
                    user.email = args.email;
                }

                return user;
            }
        },


        // DELETE USER
        deleteUser: {
            type: UserType,

            args: {
                id: {
                    type: new GraphQLNonNull(GraphQLInt)
                }
            },

            resolve(parent, args) {

                const userIndex = users.findIndex(
                    user => user.id === args.id
                );

                if (userIndex === -1) {
                    throw new Error("User not found");
                }

                const deletedUser = users.splice(userIndex, 1);

                return deletedUser[0];
            }
        }
    }
});


// =====================================================
// GRAPHQL SCHEMA
// =====================================================

const schema = new GraphQLSchema({
    query: RootQuery,
    mutation: Mutation
});


// =====================================================
// GRAPHQL ENDPOINT
// =====================================================

app.use(
    "/graphql",
    graphqlHTTP({
        schema: schema,
        graphiql: true
    })
);


// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`GraphQL running at http://localhost:${PORT}/graphql`);
});